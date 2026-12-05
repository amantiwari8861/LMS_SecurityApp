package in.iamandroid.lms.repository;


import in.iamandroid.lms.entity.RefreshSession;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface RefreshSessionRepository extends JpaRepository<RefreshSession, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT s FROM RefreshSession s
        WHERE s.id = :id
    """)
    Optional<RefreshSession> findByIdForUpdate(
            @Param("id") UUID id
    );
}