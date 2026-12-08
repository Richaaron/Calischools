package com.calischools.results.web;

import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Score;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.TermResult;
import com.calischools.results.domain.embed.AffectiveRatings;
import com.calischools.results.domain.embed.PsychomotorRatings;
import com.calischools.results.domain.enums.SchoolSection;
import com.calischools.results.exception.BusinessException;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ClassSubjectRepository;
import com.calischools.results.repository.ParentStudentRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.ScoreRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.repository.TermResultRepository;
import com.calischools.results.security.SecurityUtils;
import com.calischools.results.security.UserPrincipal;
import com.calischools.results.service.AccountProvisioningService;
import com.calischools.results.service.GradeInfo;
import com.calischools.results.service.Mapper;
import com.calischools.results.service.ScoringService;
import com.calischools.results.web.dto.AffectiveDto;
import com.calischools.results.web.dto.ClassDto;
import com.calischools.results.web.dto.ClassSubjectDto;
import com.calischools.results.web.dto.ClassTermRequest;
import com.calischools.results.web.dto.FormClassRowDto;
import com.calischools.results.web.dto.PsychomotorDto;
import com.calischools.results.web.dto.ResultRowDto;
import com.calischools.results.web.dto.ScoreSheetDto;
import com.calischools.results.web.dto.ScoreSheetRowDto;
import com.calischools.results.web.dto.ScoreSheetSubmitRequest;
import com.calischools.results.web.dto.ScoreSheetSubmitRow;
import com.calischools.results.web.dto.StudentDto;
import com.calischools.results.web.dto.StudentRequest;
import com.calischools.results.web.dto.TeacherDto;
import com.calischools.results.web.dto.TermResultRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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
@RequestMapping("/api/teacher")
public class TeacherController {

    private final TeacherRepository teacherRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final StudentRepository studentRepository;
    private final ParentStudentRepository parentStudentRepository;
    private final TermRepository termRepository;
    private final ScoreRepository scoreRepository;
    private final TermResultRepository termResultRepository;
    private final ScoringService scoringService;
    private final AccountProvisioningService accountProvisioningService;

    public TeacherController(TeacherRepository teacherRepository,
                             ClassSubjectRepository classSubjectRepository,
                             SchoolClassRepository schoolClassRepository,
                             StudentRepository studentRepository,
                             ParentStudentRepository parentStudentRepository,
                             TermRepository termRepository,
                             ScoreRepository scoreRepository,
                             TermResultRepository termResultRepository,
                             ScoringService scoringService,
                             AccountProvisioningService accountProvisioningService) {
        this.teacherRepository = teacherRepository;
        this.classSubjectRepository = classSubjectRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.studentRepository = studentRepository;
        this.parentStudentRepository = parentStudentRepository;
        this.termRepository = termRepository;
        this.scoreRepository = scoreRepository;
        this.termResultRepository = termResultRepository;
        this.scoringService = scoringService;
        this.accountProvisioningService = accountProvisioningService;
    }

    private Teacher currentTeacher() {
        UserPrincipal principal = SecurityUtils.currentPrincipal();
        return teacherRepository.findByUser_Id(principal.getUser().getId())
                .orElseThrow(() -> new NotFoundException("Teacher profile not found"));
    }

    private void assertAssigned(ClassSubject classSubject) {
        Teacher teacher = currentTeacher();
        boolean assignedSubject = classSubject.getTeacher() != null
                && classSubject.getTeacher().getId().equals(teacher.getId());
        if (!assignedSubject && !isPrimaryFormTeacher(teacher, classSubject.getSchoolClass())) {
            throw new BusinessException("You are not assigned to this class subject");
        }
    }

    /**
     * True when the teacher is the form (class) teacher of a PRIMARY class. In primary
     * school a class teacher covers every subject for their class.
     */
    private boolean isPrimaryFormTeacher(Teacher teacher, SchoolClass schoolClass) {
        return schoolClass != null
                && schoolClass.getSchoolSection() == SchoolSection.PRIMARY
                && schoolClass.getFormTeacher() != null
                && schoolClass.getFormTeacher().getId().equals(teacher.getId());
    }

    private boolean isFormTeacher(Teacher teacher, SchoolClass schoolClass) {
        return schoolClass != null
                && schoolClass.getFormTeacher() != null
                && schoolClass.getFormTeacher().getId().equals(teacher.getId());
    }

    /** Classes the teacher can act on: their subject classes plus any class they are the form teacher of. */
    private List<SchoolClass> teacherClasses(Teacher teacher) {
        Map<UUID, SchoolClass> classes = new LinkedHashMap<>();
        for (ClassSubject cs : classSubjectRepository.findByTeacher_Id(teacher.getId())) {
            classes.put(cs.getSchoolClass().getId(), cs.getSchoolClass());
        }
        for (SchoolClass sc : schoolClassRepository.findAllByOrderByLevelAsc()) {
            if (isFormTeacher(teacher, sc)) {
                classes.put(sc.getId(), sc);
            }
        }
        return new ArrayList<>(classes.values());
    }

    @GetMapping("/profile")
    public TeacherDto profile() {
        return Mapper.teacherDto(currentTeacher());
    }

    @GetMapping("/classes")
    public List<ClassDto> classes() {
        Teacher teacher = currentTeacher();
        return teacherClasses(teacher).stream().map(Mapper::classDto).toList();
    }

    @GetMapping("/class-subjects")
    public List<ClassSubjectDto> classSubjects(@RequestParam UUID classId) {
        Teacher teacher = currentTeacher();
        SchoolClass schoolClass = schoolClassRepository.findById(classId).orElse(null);
        // Primary form teachers cover every subject in their class.
        if (isPrimaryFormTeacher(teacher, schoolClass)) {
            return classSubjectRepository.findBySchoolClass_Id(classId).stream()
                    .map(Mapper::classSubjectDto)
                    .toList();
        }
        return classSubjectRepository.findByTeacher_Id(teacher.getId()).stream()
                .filter(cs -> cs.getSchoolClass().getId().equals(classId))
                .map(Mapper::classSubjectDto)
                .toList();
    }

    @GetMapping("/score-sheet")
    public ScoreSheetDto scoreSheet(@RequestParam UUID classSubjectId, @RequestParam UUID termId) {
        ClassSubject classSubject = classSubjectRepository.findById(classSubjectId)
                .orElseThrow(() -> new NotFoundException("Class subject not found"));
        assertAssigned(classSubject);
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        return buildSheet(classSubject, term);
    }

    @PostMapping("/score-sheet")
    @Transactional
    public ScoreSheetDto saveScoreSheet(@Valid @RequestBody ScoreSheetSubmitRequest request) {
        ClassSubject classSubject = classSubjectRepository.findById(request.classSubjectId())
                .orElseThrow(() -> new NotFoundException("Class subject not found"));
        assertAssigned(classSubject);
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));
        if (request.rows() != null) {
            for (ScoreSheetSubmitRow row : request.rows()) {
                Student student = studentRepository.findById(row.studentId())
                        .orElseThrow(() -> new NotFoundException("Student not found"));
                int total = scoringService.computeTotal(row.firstCa(), row.secondCa(), row.exam());
                GradeInfo grade = scoringService.gradeFor(classSubject.getSchoolClass().getSchoolSection(), total);
                Score score = scoreRepository
                        .findByStudent_IdAndClassSubject_IdAndTerm_Id(student.getId(), classSubject.getId(), term.getId())
                        .orElseGet(() -> {
                            Score s = new Score();
                            s.setStudent(student);
                            s.setClassSubject(classSubject);
                            s.setTerm(term);
                            return s;
                        });
                score.setFirstCa(row.firstCa());
                score.setSecondCa(row.secondCa());
                score.setExam(row.exam());
                score.setTotal(total);
                score.setGrade(grade.grade());
                score.setRemark(grade.remark());
                scoreRepository.save(score);
            }
        }
        return buildSheet(classSubject, term);
    }

    private ScoreSheetDto buildSheet(ClassSubject classSubject, Term term) {
        List<Student> students = studentRepository.findBySchoolClass(classSubject.getSchoolClass());
        List<ScoreSheetRowDto> rows = new ArrayList<>();
        for (Student student : students) {
            Score score = scoreRepository
                    .findByStudent_IdAndClassSubject_IdAndTerm_Id(student.getId(), classSubject.getId(), term.getId())
                    .orElse(null);
            rows.add(new ScoreSheetRowDto(
                    student.getId(),
                    student.getAdmissionNumber(),
                    fullName(student),
                    score == null ? null : score.getFirstCa(),
                    score == null ? null : score.getSecondCa(),
                    score == null ? null : score.getExam(),
                    score == null ? null : score.getTotal(),
                    score == null ? null : score.getGrade()));
        }
        return new ScoreSheetDto(
                classSubject.getId(),
                classSubject.getSubject().getName(),
                classSubject.getSchoolClass().getName(),
                term.getId(),
                term.getName() != null ? term.getName().name() : null,
                ScoringService.MAX_FIRST_CA,
                ScoringService.MAX_SECOND_CA,
                ScoringService.MAX_EXAM,
                rows);
    }

    @GetMapping("/form-class")
    public List<FormClassRowDto> formClass(@RequestParam(required = false) UUID classId,
                                           @RequestParam UUID termId) {
        Teacher teacher = currentTeacher();
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));

        SchoolClass schoolClass = null;
        List<SchoolClass> myClasses = teacherClasses(teacher);
        if (classId != null) {
            schoolClass = myClasses.stream().filter(c -> c.getId().equals(classId)).findFirst().orElse(null);
        }
        if (schoolClass == null && !myClasses.isEmpty()) {
            schoolClass = myClasses.get(0);
        }
        if (schoolClass == null) {
            return List.of();
        }

        List<FormClassRowDto> rows = new ArrayList<>();
        for (Student student : studentRepository.findBySchoolClass(schoolClass)) {
            TermResult tr = termResultRepository.findByStudentAndTerm(student, term).orElse(null);
            rows.add(new FormClassRowDto(
                    student.getId(),
                    student.getAdmissionNumber(),
                    fullName(student),
                    tr == null || tr.getSubjectCount() == null ? 0 : tr.getSubjectCount(),
                    tr == null || tr.getTotalScore() == null ? 0 : tr.getTotalScore(),
                    tr == null || tr.getAverage() == null ? 0.0 : tr.getAverage(),
                    tr == null ? null : tr.getPosition(),
                    tr == null ? null : tr.getClassSize(),
                    toAffectiveDto(tr == null ? null : tr.getAffective()),
                    toPsychomotorDto(tr == null ? null : tr.getPsychomotor()),
                    tr == null ? null : tr.getClassTeacherRemark(),
                    tr == null ? null : tr.getPrincipalRemark()));
        }
        return rows;
    }

    @PostMapping("/term-result")
    @Transactional
    public FormClassRowDto saveTermResult(@Valid @RequestBody TermResultRequest request) {
        Student student = studentRepository.findById(request.studentId())
                .orElseThrow(() -> new NotFoundException("Student not found"));
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));

        TermResult termResult = termResultRepository.findByStudentAndTerm(student, term)
                .orElseGet(() -> {
                    TermResult tr = new TermResult();
                    tr.setStudent(student);
                    tr.setTerm(term);
                    return tr;
                });
        if (request.affective() != null) {
            AffectiveRatings ratings = termResult.getAffective() == null ? new AffectiveRatings() : termResult.getAffective();
            ratings.setPunctuality(request.affective().punctuality());
            ratings.setNeatness(request.affective().neatness());
            ratings.setHonesty(request.affective().honesty());
            ratings.setPoliteness(request.affective().politeness());
            ratings.setParticipation(request.affective().participation());
            termResult.setAffective(ratings);
        }
        if (request.psychomotor() != null) {
            PsychomotorRatings ratings = termResult.getPsychomotor() == null ? new PsychomotorRatings() : termResult.getPsychomotor();
            ratings.setHandwriting(request.psychomotor().handwriting());
            ratings.setSports(request.psychomotor().sports());
            ratings.setDrawing(request.psychomotor().drawing());
            ratings.setHandlingTools(request.psychomotor().handlingTools());
            termResult.setPsychomotor(ratings);
        }
        if (request.classTeacherRemark() != null) {
            termResult.setClassTeacherRemark(request.classTeacherRemark());
        }
        termResult.setPublished(false);
        termResultRepository.save(termResult);

        scoringService.computeTermResults(student.getSchoolClass(), term);

        TermResult updated = termResultRepository.findByStudentAndTerm(student, term).orElse(termResult);
        return new FormClassRowDto(
                student.getId(),
                student.getAdmissionNumber(),
                fullName(student),
                updated.getSubjectCount() == null ? 0 : updated.getSubjectCount(),
                updated.getTotalScore() == null ? 0 : updated.getTotalScore(),
                updated.getAverage() == null ? 0.0 : updated.getAverage(),
                updated.getPosition(),
                updated.getClassSize(),
                toAffectiveDto(updated.getAffective()),
                toPsychomotorDto(updated.getPsychomotor()),
                updated.getClassTeacherRemark(),
                updated.getPrincipalRemark());
    }

    @PostMapping("/results/recompute")
    public ResponseEntity<List<ResultRowDto>> recompute(@Valid @RequestBody ClassTermRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(request.classId())
                .orElseThrow(() -> new NotFoundException("Class not found"));
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));
        List<ResultRowDto> rows = scoringService.computeTermResults(schoolClass, term).stream()
                .map(tr -> new ResultRowDto(
                        tr.getStudent().getId(),
                        tr.getStudent().getAdmissionNumber(),
                        fullName(tr.getStudent()),
                        tr.getSubjectCount() == null ? 0 : tr.getSubjectCount(),
                        tr.getTotalScore() == null ? 0 : tr.getTotalScore(),
                        tr.getAverage() == null ? 0.0 : tr.getAverage(),
                        tr.getPosition(),
                        tr.getClassSize(),
                        tr.isPublished(),
                        tr.getClassTeacherRemark(),
                        tr.getPrincipalRemark()))
                .toList();
        return ResponseEntity.ok(rows);
    }

    // ---------------- Students (teacher-managed, own classes only) ----------------

    @GetMapping("/students")
    public List<StudentDto> students(@RequestParam(required = false) UUID classId) {
        Teacher teacher = currentTeacher();
        List<SchoolClass> myClasses = teacherClasses(teacher);
        if (classId != null) {
            if (myClasses.stream().noneMatch(c -> c.getId().equals(classId))) {
                throw new BusinessException("You do not have access to this class");
            }
            SchoolClass schoolClass = schoolClassRepository.findById(classId)
                    .orElseThrow(() -> new NotFoundException("Class not found"));
            return toStudentDtos(studentRepository.findBySchoolClass(schoolClass));
        }
        List<StudentDto> students = new ArrayList<>();
        for (SchoolClass schoolClass : myClasses) {
            students.addAll(toStudentDtos(studentRepository.findBySchoolClass(schoolClass)));
        }
        return students;
    }

    @PostMapping("/students")
    public ResponseEntity<StudentDto> createStudent(@Valid @RequestBody StudentRequest request) {
        requireClassAccess(currentTeacher(), request.schoolClassId());
        return ResponseEntity.status(HttpStatus.CREATED).body(accountProvisioningService.createStudent(request));
    }

    @DeleteMapping("/students/{id}")
    @Transactional
    public ResponseEntity<Void> deleteStudent(@PathVariable UUID id) {
        Teacher teacher = currentTeacher();
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        requireClassAccess(teacher, student.getSchoolClass() == null ? null : student.getSchoolClass().getId());
        // Remove dependent records first to satisfy foreign keys.
        scoreRepository.deleteAll(scoreRepository.findByStudent(student));
        termResultRepository.deleteAll(termResultRepository.findByStudent(student));
        parentStudentRepository.deleteAll(parentStudentRepository.findByStudent(student));
        studentRepository.delete(student);
        return ResponseEntity.noContent().build();
    }

    private void requireClassAccess(Teacher teacher, UUID classId) {
        if (classId == null || teacherClasses(teacher).stream().noneMatch(c -> c.getId().equals(classId))) {
            throw new BusinessException("You do not have access to this class");
        }
    }

    private List<StudentDto> toStudentDtos(List<Student> students) {
        return students.stream()
                .map(student -> Mapper.studentDto(student, parentStudentRepository.findByStudent_Id(student.getId())))
                .toList();
    }

    private String fullName(Student student) {
        return ((student.getFirstName() == null ? "" : student.getFirstName())
                + (student.getLastName() == null ? "" : " " + student.getLastName())).trim();
    }

    private AffectiveDto toAffectiveDto(AffectiveRatings ratings) {
        if (ratings == null) {
            return new AffectiveDto(null, null, null, null, null);
        }
        return new AffectiveDto(ratings.getPunctuality(), ratings.getNeatness(), ratings.getHonesty(),
                ratings.getPoliteness(), ratings.getParticipation());
    }

    private PsychomotorDto toPsychomotorDto(PsychomotorRatings ratings) {
        if (ratings == null) {
            return new PsychomotorDto(null, null, null, null);
        }
        return new PsychomotorDto(ratings.getHandwriting(), ratings.getSports(), ratings.getDrawing(),
                ratings.getHandlingTools());
    }
}
