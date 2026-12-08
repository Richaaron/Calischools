package com.calischools.results.service;

import com.calischools.results.domain.AcademicSession;
import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.GradingScale;
import com.calischools.results.domain.Parent;
import com.calischools.results.domain.ParentStudent;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Subject;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.Term;
import com.calischools.results.web.dto.ChildDto;
import com.calischools.results.web.dto.ClassDto;
import com.calischools.results.web.dto.ClassSubjectDto;
import com.calischools.results.web.dto.GradingScaleDto;
import com.calischools.results.web.dto.ParentViewDto;
import com.calischools.results.web.dto.SessionDto;
import com.calischools.results.web.dto.StudentDto;
import com.calischools.results.web.dto.SubjectDto;
import com.calischools.results.web.dto.TeacherDto;
import com.calischools.results.web.dto.TermDto;

import java.util.List;

public final class Mapper {

    private Mapper() {
    }

    public static TeacherDto teacherDto(Teacher teacher) {
        if (teacher == null) {
            return null;
        }
        return new TeacherDto(
                teacher.getId(),
                teacher.getUser() != null ? teacher.getUser().getId() : null,
                teacher.getFirstName(),
                teacher.getLastName(),
                teacher.getEmail(),
                teacher.getPhone(),
                teacher.getStaffId());
    }

    public static ClassDto classDto(SchoolClass schoolClass) {
        Teacher formTeacher = schoolClass.getFormTeacher();
        String formTeacherName = formTeacher == null ? null
                : ((formTeacher.getFirstName() == null ? "" : formTeacher.getFirstName())
                        + (formTeacher.getLastName() == null ? "" : " " + formTeacher.getLastName())).trim();
        return new ClassDto(schoolClass.getId(), schoolClass.getName(), schoolClass.getSchoolSection(),
                schoolClass.getLevel(),
                formTeacher == null ? null : formTeacher.getId(),
                formTeacherName);
    }

    public static SubjectDto subjectDto(Subject subject) {
        return new SubjectDto(subject.getId(), subject.getCode(), subject.getName(),
                subject.getSchoolSection(), subject.getDepartment(), subject.isCore());
    }

    public static ClassSubjectDto classSubjectDto(ClassSubject classSubject) {
        Teacher teacher = classSubject.getTeacher();
        String teacherName = teacher == null ? null : ((teacher.getFirstName() == null ? "" : teacher.getFirstName())
                + (teacher.getLastName() == null ? "" : " " + teacher.getLastName())).trim();
        Subject subject = classSubject.getSubject();
        SchoolClass schoolClass = classSubject.getSchoolClass();
        return new ClassSubjectDto(
                classSubject.getId(),
                schoolClass != null ? schoolClass.getId() : null,
                schoolClass != null ? schoolClass.getName() : null,
                subject != null ? subject.getId() : null,
                subject != null ? subject.getCode() : null,
                subject != null ? subject.getName() : null,
                teacher != null ? teacher.getId() : null,
                teacherName);
    }

    public static SessionDto sessionDto(AcademicSession session) {
        return new SessionDto(session.getId(), session.getName(), session.getStartDate(), session.getEndDate(), session.isCurrent());
    }

    public static TermDto termDto(Term term) {
        AcademicSession session = term.getAcademicSession();
        return new TermDto(term.getId(),
                session != null ? session.getId() : null,
                session != null ? session.getName() : null,
                term.getName(),
                term.getStartDate(),
                term.getEndDate(),
                term.isCurrent());
    }

    public static GradingScaleDto gradingScaleDto(GradingScale scale) {
        return new GradingScaleDto(scale.getId(), scale.getSchoolSection(), scale.getGrade(),
                scale.getMinScore(), scale.getMaxScore(), scale.getRemark(), scale.getOrderIndex());
    }

    public static ChildDto childDto(Student student) {
        SchoolClass schoolClass = student.getSchoolClass();
        return new ChildDto(student.getId(), student.getAdmissionNumber(), student.getFirstName(), student.getLastName(),
                student.getSchoolSection(),
                schoolClass != null ? schoolClass.getId() : null,
                schoolClass != null ? schoolClass.getName() : null);
    }

    public static StudentDto studentDto(Student student, List<ParentStudent> links) {
        SchoolClass schoolClass = student.getSchoolClass();
        List<ParentViewDto> parents = links == null ? List.of() : links.stream()
                .map(link -> {
                    Parent parent = link.getParent();
                    return new ParentViewDto(parent.getId(), parent.getFirstName(), parent.getLastName(),
                            parent.getEmail(), parent.getPhone(), link.getRelationship());
                })
                .toList();
        return new StudentDto(
                student.getId(),
                student.getAdmissionNumber(),
                student.getFirstName(),
                student.getLastName(),
                student.getGender(),
                student.getDateOfBirth(),
                student.getSchoolSection(),
                schoolClass != null ? schoolClass.getId() : null,
                schoolClass != null ? schoolClass.getName() : null,
                parents,
                null,
                null);
    }
}
