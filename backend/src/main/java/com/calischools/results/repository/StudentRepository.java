package com.calischools.results.repository;

import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudentRepository extends JpaRepository<Student, UUID> {

    Optional<Student> findByAdmissionNumber(String admissionNumber);

    boolean existsByAdmissionNumber(String admissionNumber);

    List<Student> findBySchoolClass(SchoolClass schoolClass);

    List<Student> findBySchoolClass_Id(UUID schoolClassId);

    List<Student> findAllByOrderByLastNameAscFirstNameAsc();

    List<Student> findByAdmissionNumberContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
            String admissionNumber, String firstName, String lastName);
}
