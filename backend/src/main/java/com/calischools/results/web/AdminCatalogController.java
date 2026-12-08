package com.calischools.results.web;

import com.calischools.results.domain.AcademicSession;
import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.GradingScale;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Subject;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.enums.Department;
import com.calischools.results.domain.enums.SchoolSection;
import com.calischools.results.exception.BusinessException;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.AcademicSessionRepository;
import com.calischools.results.repository.ClassSubjectRepository;
import com.calischools.results.repository.GradingScaleRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.SubjectRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.service.Mapper;
import com.calischools.results.web.dto.ClassDto;
import com.calischools.results.web.dto.ClassRequest;
import com.calischools.results.web.dto.ClassSubjectDto;
import com.calischools.results.web.dto.ClassSubjectRequest;
import com.calischools.results.web.dto.ClassSubjectUpdateRequest;
import com.calischools.results.web.dto.FormTeacherRequest;
import com.calischools.results.web.dto.GradingScaleDto;
import com.calischools.results.web.dto.GradingScaleUpdateRequest;
import com.calischools.results.web.dto.SessionDto;
import com.calischools.results.web.dto.SessionRequest;
import com.calischools.results.web.dto.SubjectDto;
import com.calischools.results.web.dto.SubjectRequest;
import com.calischools.results.web.dto.TeacherAssignmentDto;
import com.calischools.results.web.dto.TermDto;
import com.calischools.results.web.dto.TermRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

    private final AcademicSessionRepository academicSessionRepository;
    private final TermRepository termRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final SubjectRepository subjectRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final GradingScaleRepository gradingScaleRepository;
    private final TeacherRepository teacherRepository;

    public AdminCatalogController(AcademicSessionRepository academicSessionRepository,
                                  TermRepository termRepository,
                                  SchoolClassRepository schoolClassRepository,
                                  SubjectRepository subjectRepository,
                                  ClassSubjectRepository classSubjectRepository,
                                  GradingScaleRepository gradingScaleRepository,
                                  TeacherRepository teacherRepository) {
        this.academicSessionRepository = academicSessionRepository;
        this.termRepository = termRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.subjectRepository = subjectRepository;
        this.classSubjectRepository = classSubjectRepository;
        this.gradingScaleRepository = gradingScaleRepository;
        this.teacherRepository = teacherRepository;
    }

    // ---------------- Sessions ----------------

    @GetMapping("/sessions")
    public List<SessionDto> sessions() {
        return academicSessionRepository.findAllByOrderByNameDesc().stream().map(Mapper::sessionDto).toList();
    }

    @PostMapping("/sessions")
    public ResponseEntity<SessionDto> createSession(@Valid @RequestBody SessionRequest request) {
        if (academicSessionRepository.existsByName(request.name())) {
            throw new BusinessException("Session already exists");
        }
        AcademicSession session = new AcademicSession();
        session.setName(request.name());
        session.setStartDate(request.startDate());
        session.setEndDate(request.endDate());
        academicSessionRepository.save(session);
        return ResponseEntity.status(HttpStatus.CREATED).body(Mapper.sessionDto(session));
    }

    @PutMapping("/sessions/{id}")
    public SessionDto updateSession(@PathVariable UUID id, @Valid @RequestBody SessionRequest request) {
        AcademicSession session = academicSessionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Session not found"));
        session.setName(request.name());
        session.setStartDate(request.startDate());
        session.setEndDate(request.endDate());
        academicSessionRepository.save(session);
        return Mapper.sessionDto(session);
    }

    @PostMapping("/sessions/{id}/set-current")
    @Transactional
    public ResponseEntity<Void> setCurrentSession(@PathVariable UUID id) {
        AcademicSession target = academicSessionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Session not found"));
        for (AcademicSession session : academicSessionRepository.findAll()) {
            session.setCurrent(session.getId().equals(target.getId()));
            academicSessionRepository.save(session);
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable UUID id) {
        if (!academicSessionRepository.existsById(id)) {
            throw new NotFoundException("Session not found");
        }
        academicSessionRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- Terms ----------------

    @GetMapping("/sessions/{sessionId}/terms")
    public List<TermDto> terms(@PathVariable UUID sessionId) {
        return termRepository.findByAcademicSession_IdOrderByNameAsc(sessionId).stream().map(Mapper::termDto).toList();
    }

    @PostMapping("/terms")
    public ResponseEntity<TermDto> createTerm(@Valid @RequestBody TermRequest request) {
        AcademicSession session = academicSessionRepository.findById(request.academicSessionId())
                .orElseThrow(() -> new NotFoundException("Session not found"));
        if (termRepository.findByAcademicSession_IdAndName(session.getId(), request.name()).isPresent()) {
            throw new BusinessException("Term already exists for this session");
        }
        Term term = new Term();
        term.setAcademicSession(session);
        term.setName(request.name());
        term.setStartDate(request.startDate());
        term.setEndDate(request.endDate());
        termRepository.save(term);
        return ResponseEntity.status(HttpStatus.CREATED).body(Mapper.termDto(term));
    }

    @PostMapping("/terms/{id}/set-current")
    @Transactional
    public ResponseEntity<Void> setCurrentTerm(@PathVariable UUID id) {
        Term target = termRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        List<Term> sessionTerms = termRepository.findByAcademicSession_Id(target.getAcademicSession().getId());
        for (Term term : sessionTerms) {
            term.setCurrent(term.getId().equals(target.getId()));
            termRepository.save(term);
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/terms/{id}")
    public ResponseEntity<Void> deleteTerm(@PathVariable UUID id) {
        if (!termRepository.existsById(id)) {
            throw new NotFoundException("Term not found");
        }
        termRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- Classes ----------------

    @GetMapping("/classes")
    public List<ClassDto> classes(@RequestParam(required = false) SchoolSection section) {
        List<SchoolClass> list = section == null
                ? schoolClassRepository.findAllByOrderByLevelAsc()
                : schoolClassRepository.findBySchoolSectionOrderByLevelAsc(section);
        return list.stream().map(Mapper::classDto).toList();
    }

    @PostMapping("/classes")
    public ResponseEntity<ClassDto> createClass(@Valid @RequestBody ClassRequest request) {
        if (schoolClassRepository.existsByName(request.name())) {
            throw new BusinessException("Class already exists");
        }
        SchoolClass schoolClass = new SchoolClass();
        schoolClass.setName(request.name());
        schoolClass.setSchoolSection(request.schoolSection());
        schoolClass.setLevel(request.level());
        schoolClassRepository.save(schoolClass);
        return ResponseEntity.status(HttpStatus.CREATED).body(Mapper.classDto(schoolClass));
    }

    @PutMapping("/classes/{id}")
    public ClassDto updateClass(@PathVariable UUID id, @Valid @RequestBody ClassRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Class not found"));
        schoolClass.setName(request.name());
        schoolClass.setSchoolSection(request.schoolSection());
        schoolClass.setLevel(request.level());
        schoolClassRepository.save(schoolClass);
        return Mapper.classDto(schoolClass);
    }

    @DeleteMapping("/classes/{id}")
    public ResponseEntity<Void> deleteClass(@PathVariable UUID id) {
        if (!schoolClassRepository.existsById(id)) {
            throw new NotFoundException("Class not found");
        }
        schoolClassRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/classes/{id}/form-teacher")
    public ClassDto setFormTeacher(@PathVariable UUID id, @RequestBody FormTeacherRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Class not found"));
        if (request.teacherId() == null) {
            schoolClass.setFormTeacher(null);
        } else {
            Teacher teacher = teacherRepository.findById(request.teacherId())
                    .orElseThrow(() -> new NotFoundException("Teacher not found"));
            schoolClass.setFormTeacher(teacher);
        }
        schoolClassRepository.save(schoolClass);
        return Mapper.classDto(schoolClass);
    }

    // ---------------- Teacher assignments ----------------

    @GetMapping("/teachers/assignments")
    public List<TeacherAssignmentDto> teacherAssignments() {
        Map<UUID, List<String>> formClasses = new LinkedHashMap<>();
        for (SchoolClass schoolClass : schoolClassRepository.findAllByOrderByLevelAsc()) {
            Teacher formTeacher = schoolClass.getFormTeacher();
            if (formTeacher != null) {
                formClasses.computeIfAbsent(formTeacher.getId(), key -> new ArrayList<>()).add(schoolClass.getName());
            }
        }
        Map<UUID, List<String>> subjectClasses = new LinkedHashMap<>();
        for (ClassSubject classSubject : classSubjectRepository.findAll()) {
            Teacher teacher = classSubject.getTeacher();
            if (teacher != null && classSubject.getSchoolClass() != null) {
                subjectClasses.computeIfAbsent(teacher.getId(), key -> new ArrayList<>())
                        .add(classSubject.getSchoolClass().getName());
            }
        }
        return teacherRepository.findAllByOrderByFirstNameAsc().stream()
                .map(teacher -> new TeacherAssignmentDto(
                        teacher.getId(),
                        formClasses.getOrDefault(teacher.getId(), List.of()),
                        subjectClasses.getOrDefault(teacher.getId(), List.of())))
                .toList();
    }

    // ---------------- Subjects ----------------

    @GetMapping("/subjects")
    public List<SubjectDto> subjects(@RequestParam(required = false) SchoolSection section) {
        List<Subject> list = section == null
                ? subjectRepository.findAllByOrderByCodeAsc()
                : subjectRepository.findBySchoolSectionOrderByNameAsc(section);
        return list.stream().map(Mapper::subjectDto).toList();
    }

    @PostMapping("/subjects")
    public ResponseEntity<SubjectDto> createSubject(@Valid @RequestBody SubjectRequest request) {
        if (subjectRepository.existsByCode(request.code())) {
            throw new BusinessException("Subject code already exists");
        }
        Subject subject = new Subject();
        subject.setCode(request.code());
        subject.setName(request.name());
        subject.setSchoolSection(request.schoolSection());
        subject.setDepartment(request.department() == null ? Department.NONE : request.department());
        subject.setCore(request.core() == null || request.core());
        subjectRepository.save(subject);
        return ResponseEntity.status(HttpStatus.CREATED).body(Mapper.subjectDto(subject));
    }

    @PutMapping("/subjects/{id}")
    public SubjectDto updateSubject(@PathVariable UUID id, @Valid @RequestBody SubjectRequest request) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Subject not found"));
        subject.setCode(request.code());
        subject.setName(request.name());
        subject.setSchoolSection(request.schoolSection());
        subject.setDepartment(request.department() == null ? Department.NONE : request.department());
        subject.setCore(request.core() == null || request.core());
        subjectRepository.save(subject);
        return Mapper.subjectDto(subject);
    }

    @DeleteMapping("/subjects/{id}")
    public ResponseEntity<Void> deleteSubject(@PathVariable UUID id) {
        if (!subjectRepository.existsById(id)) {
            throw new NotFoundException("Subject not found");
        }
        subjectRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- Class subjects ----------------

    @GetMapping("/class-subjects")
    public List<ClassSubjectDto> classSubjects(@RequestParam(required = false) UUID classId) {
        List<ClassSubject> list = classId == null
                ? classSubjectRepository.findAll()
                : classSubjectRepository.findBySchoolClass_Id(classId);
        return list.stream().map(Mapper::classSubjectDto).toList();
    }

    @PostMapping("/class-subjects")
    public ResponseEntity<ClassSubjectDto> createClassSubject(@Valid @RequestBody ClassSubjectRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(request.schoolClassId())
                .orElseThrow(() -> new NotFoundException("Class not found"));
        Subject subject = subjectRepository.findById(request.subjectId())
                .orElseThrow(() -> new NotFoundException("Subject not found"));
        if (classSubjectRepository.existsBySchoolClass_IdAndSubject_Id(schoolClass.getId(), subject.getId())) {
            throw new BusinessException("Subject already assigned to this class");
        }
        ClassSubject classSubject = new ClassSubject();
        classSubject.setSchoolClass(schoolClass);
        classSubject.setSubject(subject);
        if (request.teacherId() != null) {
            Teacher teacher = teacherRepository.findById(request.teacherId())
                    .orElseThrow(() -> new NotFoundException("Teacher not found"));
            classSubject.setTeacher(teacher);
        }
        classSubjectRepository.save(classSubject);
        return ResponseEntity.status(HttpStatus.CREATED).body(Mapper.classSubjectDto(classSubject));
    }

    @PutMapping("/class-subjects/{id}")
    public ClassSubjectDto updateClassSubject(@PathVariable UUID id, @RequestBody ClassSubjectUpdateRequest request) {
        ClassSubject classSubject = classSubjectRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Class subject not found"));
        if (request.teacherId() != null) {
            Teacher teacher = teacherRepository.findById(request.teacherId())
                    .orElseThrow(() -> new NotFoundException("Teacher not found"));
            classSubject.setTeacher(teacher);
        } else {
            classSubject.setTeacher(null);
        }
        classSubjectRepository.save(classSubject);
        return Mapper.classSubjectDto(classSubject);
    }

    @DeleteMapping("/class-subjects/{id}")
    public ResponseEntity<Void> deleteClassSubject(@PathVariable UUID id) {
        if (!classSubjectRepository.existsById(id)) {
            throw new NotFoundException("Class subject not found");
        }
        classSubjectRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- Grading scales ----------------

    @GetMapping("/grading-scales")
    public List<GradingScaleDto> gradingScales(@RequestParam(required = false) SchoolSection section) {
        List<GradingScale> list = section == null
                ? gradingScaleRepository.findAll()
                : gradingScaleRepository.findBySchoolSectionOrderByOrderIndexAsc(section);
        return list.stream().map(Mapper::gradingScaleDto).toList();
    }

    @PutMapping("/grading-scales")
    @Transactional
    public List<GradingScaleDto> replaceGradingScales(@Valid @RequestBody List<GradingScaleUpdateRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            throw new BusinessException("At least one grading scale is required");
        }
        requests.stream().map(GradingScaleUpdateRequest::schoolSection).distinct().forEach(section -> {
            gradingScaleRepository.deleteBySchoolSection(section);
            for (GradingScaleUpdateRequest request : requests) {
                if (request.schoolSection() == section) {
                    GradingScale scale = new GradingScale();
                    scale.setSchoolSection(request.schoolSection());
                    scale.setGrade(request.grade());
                    scale.setMinScore(request.minScore());
                    scale.setMaxScore(request.maxScore());
                    scale.setRemark(request.remark());
                    scale.setOrderIndex(request.orderIndex());
                    gradingScaleRepository.save(scale);
                }
            }
        });
        return gradingScaleRepository.findAll().stream().map(Mapper::gradingScaleDto).toList();
    }
}
