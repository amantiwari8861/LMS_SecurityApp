package in.iamandroid.lms.service;


import in.iamandroid.lms.dto.AuthResponse;
import in.iamandroid.lms.entity.GenericUser;
import in.iamandroid.lms.entity.RefreshSession;
import in.iamandroid.lms.entity.RefreshToken;
import in.iamandroid.lms.exception.InvalidRefreshTokenException;
import in.iamandroid.lms.repository.RefreshSessionRepository;
import in.iamandroid.lms.repository.RefreshTokenRepository;
import in.iamandroid.lms.service.JwtService;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;

import java.time.Duration;
import java.time.Instant;

import java.util.Base64;
import java.util.HexFormat;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshSessionRepository sessionRepository;

    private final RefreshTokenRepository tokenRepository;

    private final JwtService jwtService;

    private static final SecureRandom RANDOM =
            new SecureRandom();

    @Value("${jwt.access-expiration}")
    private long accessExpiration;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;


    // 1. Create a new login session

    @Transactional
    public AuthResponse createSession(GenericUser user) {
        Instant now = Instant.now();

        RefreshSession session = RefreshSession.builder()
                .user(user)
                .createdAt(now)
                .expiresAt(
                        now.plusSeconds(refreshExpiration)
                )
                .build();

        sessionRepository.save(session);

        return generateTokenPair(session);
    }


    // 2. Refresh and rotate tokens

    @Transactional(
            noRollbackFor = InvalidRefreshTokenException.class
    )
    public AuthResponse refresh(String rawToken) {

        String hash = hashToken(rawToken);

        var sessionId = tokenRepository
                .findSessionIdByTokenHash(hash)
                .orElseThrow(
                        InvalidRefreshTokenException::new
                );

        RefreshSession session = sessionRepository
                .findByIdForUpdate(sessionId)
                .orElseThrow(
                        InvalidRefreshTokenException::new
                );

        RefreshToken token = tokenRepository
                .findByTokenHash(hash)
                .orElseThrow(
                        InvalidRefreshTokenException::new
                );

        Instant now = Instant.now();

        // Validate session expiration and revocation

        if (!session.isActive(now)) {

            throw new InvalidRefreshTokenException();
        }

        // Detect reuse of an already consumed token

        if (token.isUsed()) {

            session.setRevokedAt(now);

            throw new InvalidRefreshTokenException();
        }

        // Check whether the account is still enabled

        if (!session.getUser().isEnabled()) {

            session.setRevokedAt(now);

            throw new InvalidRefreshTokenException();
        }

        // Consume the current refresh token

        token.setUsedAt(now);

        // Generate new access and refresh tokens

        return generateTokenPair(session);
    }


    // 3. Logout and revoke the session

    @Transactional
    public void revoke(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            return;
        }

        tokenRepository
                .findSessionIdByTokenHash(
                        hashToken(rawToken)
                )
                .flatMap(
                        sessionRepository::findByIdForUpdate
                )
                .ifPresent(session -> {

                    if (session.getRevokedAt() == null) {

                        session.setRevokedAt(Instant.now());
                    }
                });
    }


    // 4. Generate access token + refresh token

    private AuthResponse generateTokenPair(
            RefreshSession session
    ) {

        String rawRefreshToken = generateSecureToken();

        RefreshToken refreshToken = RefreshToken.builder()

                .session(session)

                .tokenHash(hashToken(rawRefreshToken))

                .createdAt(Instant.now())

                .build();

        tokenRepository.save(refreshToken);

        GenericUser user = session.getUser();

        String accessToken =
                jwtService.generateAccessToken(
                        user,
                        session.getId()
                );

        long refreshExpiresIn = Math.max(
                0,
                Duration.between(
                        Instant.now(),
                        session.getExpiresAt()
                ).toSeconds()
        );

        return new AuthResponse(

                accessToken,

                rawRefreshToken,

                "Bearer",

                accessExpiration,

                refreshExpiresIn,

                Set.copyOf(user.getRoles())
        );
    }


    // 5. Generate a cryptographically secure random token

    private String generateSecureToken() {

        byte[] bytes = new byte[32];

        RANDOM.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }


    // 6. Hash refresh token before database storage

    private String hashToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {

            throw new InvalidRefreshTokenException();
        }

        try {

            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    rawToken.getBytes(
                            StandardCharsets.UTF_8
                    )
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException ex) {

            throw new IllegalStateException(
                    "SHA-256 unavailable",
                    ex
            );
        }
    }
}