package com.calischools.results.repository;

import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TeacherRepository extends JpaRepository<Teacher, UUID> {

    Optional<Teacher> findByUser(User user);

    Optional<Teacher> findByUser_Id(UUID userId);

    Optional<Teacher> findByStaffId(String staffId);

    boolean existsByStaffId(String staffId);

    Optional<Teacher> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    List<Teacher> findAllByOrderByFirstNameAsc();
}
