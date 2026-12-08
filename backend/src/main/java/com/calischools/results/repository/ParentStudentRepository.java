package com.calischools.results.repository;

import com.calischools.results.domain.Parent;
import com.calischools.results.domain.ParentStudent;
import com.calischools.results.domain.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ParentStudentRepository extends JpaRepository<ParentStudent, UUID> {

    List<ParentStudent> findByParent(Parent parent);

    List<ParentStudent> findByParent_Id(UUID parentId);

    List<ParentStudent> findByStudent(Student student);

    List<ParentStudent> findByStudent_Id(UUID studentId);

    Optional<ParentStudent> findByParent_IdAndStudent_Id(UUID parentId, UUID studentId);

    boolean existsByParent_IdAndStudent_Id(UUID parentId, UUID studentId);
}
