package in.iamandroid.lms.service;


import in.iamandroid.lms.entity.GenericUser;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final JwtEncoder jwtEncoder;

    @Value("${jwt.issuer}")
    private String issuer;

    @Value("${jwt.audience}")
    private String audience;

    @Value("${jwt.access-expiration}")
    private long accessExpiration;

    public String generateAccessToken(
            GenericUser user,
            UUID sessionId
    ) {

        Instant now = Instant.now();

        List<String> roles = user.getRoles()
                .stream()
                .map(Enum::name)
                .toList();

        JwtClaimsSet claims = JwtClaimsSet.builder()

                .issuer(issuer)

                .audience(List.of(audience))

                .subject(user.getId().toString())

                .issuedAt(now)

                .expiresAt(
                        now.plusSeconds(accessExpiration)
                )

                .id(UUID.randomUUID().toString())

                .claim("email", user.getEmail())

                .claim("roles", roles)

                .claim("sid", sessionId.toString())

                .build();

        JwsHeader header = JwsHeader
                .with(MacAlgorithm.HS256)
                .type("JWT")
                .build();

        return jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }
}