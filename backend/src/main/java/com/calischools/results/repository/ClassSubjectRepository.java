package com.calischools.results.repository;

import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Subject;
import com.calischools.results.domain.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClassSubjectRepository extends JpaRepository<ClassSubject, UUID> {

    List<ClassSubject> findBySchoolClass(SchoolClass schoolClass);

    List<ClassSubject> findBySchoolClass_Id(UUID schoolClassId);

    List<ClassSubject> findByTeacher(Teacher teacher);

    List<ClassSubject> findByTeacher_Id(UUID teacherId);

    Optional<ClassSubject> findBySchoolClass_IdAndSubject_Id(UUID schoolClassId, UUID subjectId);

    boolean existsBySchoolClass_IdAndSubject_Id(UUID schoolClassId, UUID subjectId);

    List<ClassSubject> findBySubject(Subject subject);
}
