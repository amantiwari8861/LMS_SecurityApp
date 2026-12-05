package in.iamandroid.lms.repository;

import in.iamandroid.lms.entity.GenericUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GenericUserRepository extends JpaRepository<GenericUser, Long> {

    Optional<GenericUser> findByEmail(String email);

    boolean existsByEmail(String email);
}