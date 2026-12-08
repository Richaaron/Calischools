package com.calischools.results.repository;

import com.calischools.results.domain.Parent;
import com.calischools.results.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ParentRepository extends JpaRepository<Parent, UUID> {

    Optional<Parent> findByUser(User user);

    Optional<Parent> findByUser_Id(UUID userId);

    Optional<Parent> findByEmailIgnoreCase(String email);

    Optional<Parent> findByPhone(String phone);

    boolean existsByEmailIgnoreCase(String email);
}
