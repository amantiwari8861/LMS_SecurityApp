package in.iamandroid.lms.repository;


import in.iamandroid.lms.entity.RefreshToken;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, UUID> {

    Optional<RefreshToken> findByTokenHash(
            String tokenHash
    );

    @Query("""
        SELECT t.session.id FROM RefreshToken t
        WHERE t.tokenHash = :hash
    """)
    Optional<UUID> findSessionIdByTokenHash(
            @Param("hash") String hash
    );
}