package in.iamandroid.lms.service;

import in.iamandroid.lms.constants.Role;
import in.iamandroid.lms.dto.AuthResponse;
import in.iamandroid.lms.dto.GithubLoginRequest;
import in.iamandroid.lms.dto.GoogleLoginRequest;
import in.iamandroid.lms.entity.GenericUser;
import in.iamandroid.lms.repository.GenericUserRepository;

import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.Base64;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Shared account resolution for social sign-in.
 *
 * <p>Google credentials are verified locally by {@link GoogleTokenVerifier};
 * GitHub authorization codes are exchanged for a token and then resolved to a
 * primary, verified email. Both providers end up at the same place: find the
 * account by email, create a trainee account when it is new, then issue the
 * normal access + refresh token pair.</p>
 */
@Slf4j
@Service
public class OAuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final GenericUserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final RefreshTokenService refreshTokenService;

    private final GoogleTokenVerifier googleTokenVerifier;

    private final RestClient restClient;

    private final String githubClientId;

    private final String githubClientSecret;

    public OAuthService(
            GenericUserRepository userRepository,
            PasswordEncoder passwordEncoder,
            RefreshTokenService refreshTokenService,
            GoogleTokenVerifier googleTokenVerifier,
            @Value("${app.oauth.github.client-id:}") String githubClientId,
            @Value("${app.oauth.github.client-secret:}") String githubClientSecret
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.refreshTokenService = refreshTokenService;
        this.googleTokenVerifier = googleTokenVerifier;
        this.githubClientId = githubClientId == null ? "" : githubClientId.trim();
        this.githubClientSecret =
                githubClientSecret == null ? "" : githubClientSecret.trim();

        if (!this.githubClientId.isBlank()
                && this.githubClientId.equals(this.githubClientSecret)) {

            log.warn(
                    "GITHUB_CLIENT_ID is identical to GITHUB_CLIENT_SECRET. "
                            + "GitHub sign-in will fail until the OAuth App client ID is set."
            );
        }

        SimpleClientHttpRequestFactory requestFactory =
                new SimpleClientHttpRequestFactory();

        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(10));

        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {

        GoogleTokenVerifier.GoogleUser googleUser =
                googleTokenVerifier.verify(request.credential());

        GenericUser user = findOrCreateUser(
                googleUser.email(),
                googleUser.name()
        );

        return refreshTokenService.createSession(user);
    }

    public AuthResponse loginWithGithub(GithubLoginRequest request) {

        GithubUser githubUser = fetchGithubUser(request.code());

        GenericUser user = findOrCreateUser(
                githubUser.email(),
                githubUser.name()
        );

        return refreshTokenService.createSession(user);
    }

    private GenericUser findOrCreateUser(
            String rawEmail,
            String rawName
    ) {

        String email = normalizeEmail(rawEmail);

        if (email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "The provider did not return an email address"
            );
        }

        var existing = userRepository.findByEmail(email);

        if (existing.isPresent()) {

            GenericUser user = existing.get();

            if (!user.isEnabled()) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "This account is disabled"
                );
            }

            return user;
        }

        GenericUser created = GenericUser.builder()
                .name(displayName(rawName, email))
                .email(email)
                .password(passwordEncoder.encode(randomPassword()))
                .roles(new HashSet<>(Set.of(Role.TRAINEE)))
                .enabled(true)
                .build();

        try {

            return userRepository.saveAndFlush(created);

        } catch (DataIntegrityViolationException ex) {

            // Another request may have created the same email concurrently.
            return userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Unable to create the account"
                    ));
        }
    }

    private GithubUser fetchGithubUser(String code) {

        if (githubClientId.isBlank() || githubClientSecret.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "GitHub sign-in is not configured"
            );
        }

        if (code == null || code.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid GitHub authorization code"
            );
        }

        String accessToken = exchangeGithubCode(code);

        Map<String, Object> profile = githubGet(
                "https://api.github.com/user",
                accessToken
        );

        String email = primaryVerifiedEmail(accessToken);

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "GitHub email is not verified"
            );
        }

        String name = firstNonBlank(
                asString(profile.get("name")),
                asString(profile.get("login"))
        );

        return new GithubUser(email, name);
    }

    private String exchangeGithubCode(String code) {

        String form = "client_id=" + encode(githubClientId)
                + "&client_secret=" + encode(githubClientSecret)
                + "&code=" + encode(code);

        Map<String, Object> payload;

        try {

            payload = restClient.post()
                    .uri("https://github.com/login/oauth/access_token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .accept(MediaType.APPLICATION_JSON)
                    .header("User-Agent", "lms-backend")
                    .body(form)
                    .retrieve()
                    .body(new org.springframework.core.ParameterizedTypeReference<>() {
                    });

        } catch (HttpClientErrorException ex) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "GitHub authorization failed",
                    ex
            );

        } catch (RestClientException ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to reach GitHub",
                    ex
            );
        }

        String accessToken = payload == null
                ? null
                : asString(payload.get("access_token"));

        if (accessToken == null || accessToken.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "GitHub authorization failed"
            );
        }

        return accessToken;
    }

    private String primaryVerifiedEmail(String accessToken) {

        List<Map<String, Object>> emails = githubGetList(
                "https://api.github.com/user/emails",
                accessToken
        );

        String fallback = null;

        for (Map<String, Object> entry : emails) {

            boolean verified = Boolean.TRUE.equals(entry.get("verified"));
            boolean primary = Boolean.TRUE.equals(entry.get("primary"));
            String address = asString(entry.get("email"));

            if (address == null || address.isBlank() || !verified) {
                continue;
            }

            if (primary) {
                return address;
            }

            if (fallback == null) {
                fallback = address;
            }
        }

        return fallback;
    }

    private Map<String, Object> githubGet(String url, String accessToken) {

        try {

            Map<String, Object> body = restClient.get()
                    .uri(url)
                    .headers(headers -> {
                        headers.setBearerAuth(accessToken);
                        headers.set("X-GitHub-Api-Version", "2022-11-28");
                        headers.set("User-Agent", "lms-backend");
                    })
                    .retrieve()
                    .body(new org.springframework.core.ParameterizedTypeReference<>() {
                    });

            return body == null ? Map.of() : body;

        } catch (HttpClientErrorException ex) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "GitHub authorization failed",
                    ex
            );

        } catch (RestClientException ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to read the GitHub profile",
                    ex
            );
        }
    }

    private List<Map<String, Object>> githubGetList(
            String url,
            String accessToken
    ) {

        try {

            List<Map<String, Object>> body = restClient.get()
                    .uri(url)
                    .headers(headers -> {
                        headers.setBearerAuth(accessToken);
                        headers.set("X-GitHub-Api-Version", "2022-11-28");
                        headers.set("User-Agent", "lms-backend");
                    })
                    .retrieve()
                    .body(new org.springframework.core.ParameterizedTypeReference<>() {
                    });

            return body == null ? List.of() : body;

        } catch (HttpClientErrorException ex) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "GitHub authorization failed",
                    ex
            );

        } catch (RestClientException ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to read the GitHub email addresses",
                    ex
            );
        }
    }

    private static String normalizeEmail(String email) {

        return email == null
                ? ""
                : email.trim().toLowerCase(Locale.ROOT);
    }

    private static String displayName(String name, String email) {

        String trimmed = name == null ? "" : name.trim();

        if (!trimmed.isEmpty()) {
            return trimmed;
        }

        int at = email.indexOf('@');

        return at > 0 ? email.substring(0, at) : email;
    }

    private static String randomPassword() {

        byte[] bytes = new byte[32];

        RANDOM.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private static String encode(String value) {

        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private static String asString(Object value) {

        return value == null ? null : String.valueOf(value);
    }

    private static String firstNonBlank(String... values) {

        for (String value : values) {

            if (value != null && !value.isBlank()) {
                return value;
            }
        }

        return null;
    }

    private record GithubUser(String email, String name) {
    }
}
