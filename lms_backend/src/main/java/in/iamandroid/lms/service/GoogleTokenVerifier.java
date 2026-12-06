package in.iamandroid.lms.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;

/**
 * Verifies the ID token produced by Google Identity Services.
 *
 * <p>Signature and expiry are checked by {@link NimbusJwtDecoder} against
 * Google's published JWKS. The issuer, audience and verified email are
 * validated here because they are specific to this application.</p>
 */
@Component
public class GoogleTokenVerifier {

    private static final Set<String> VALID_ISSUERS = Set.of(
            "https://accounts.google.com",
            "accounts.google.com"
    );

    private final NimbusJwtDecoder decoder;

    private final String clientId;

    public GoogleTokenVerifier(
            @Value("${app.oauth.google.client-id:}") String clientId
    ) {
        this.clientId = clientId == null ? "" : clientId.trim();

        this.decoder = NimbusJwtDecoder
                .withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
                .build();
    }

    public GoogleUser verify(String credential) {

        if (clientId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google sign-in is not configured"
            );
        }

        if (credential == null || credential.isBlank()) {
            throw invalidCredential();
        }

        Jwt jwt;

        try {
            jwt = decoder.decode(credential);

        } catch (JwtException | IllegalArgumentException ex) {
            throw invalidCredential();
        }

        String issuer = jwt.getClaimAsString("iss");

        if (issuer == null || !VALID_ISSUERS.contains(issuer)) {
            throw invalidCredential();
        }

        if (jwt.getAudience() == null
                || !jwt.getAudience().contains(clientId)) {
            throw invalidCredential();
        }

        if (!isEmailVerified(jwt.getClaim("email_verified"))) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Google email is not verified"
            );
        }

        String email = jwt.getClaimAsString("email");

        if (email == null || email.isBlank()) {
            throw invalidCredential();
        }

        return new GoogleUser(
                email,
                jwt.getClaimAsString("name")
        );
    }

    private static boolean isEmailVerified(Object value) {
        return Boolean.TRUE.equals(value)
                || "true".equalsIgnoreCase(String.valueOf(value));
    }

    private static ResponseStatusException invalidCredential() {
        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid Google credential"
        );
    }

    public record GoogleUser(String email, String name) {
    }
}
