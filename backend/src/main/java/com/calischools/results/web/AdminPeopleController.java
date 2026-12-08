package com.calischools.results.web;

import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.User;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ClassSubjectRepository;
import com.calischools.results.repository.ParentStudentRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.ScoreRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.TermResultRepository;
import com.calischools.results.repository.UserRepository;
import com.calischools.results.service.AccountProvisioningService;
import com.calischools.results.service.Mapper;
import com.calischools.results.web.dto.LinkParentRequest;
import com.calischools.results.web.dto.ResetPasswordResponse;
import com.calischools.results.web.dto.StudentDto;
import com.calischools.results.web.dto.StudentRequest;
import com.calischools.results.web.dto.TeacherCreatedDto;
import com.calischools.results.web.dto.TeacherDto;
import com.calischools.results.web.dto.TeacherRequest;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminPeopleController {

    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final ParentStudentRepository parentStudentRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final ScoreRepository scoreRepository;
    private final TermResultRepository termResultRepository;
    private final UserRepository userRepository;
    private final AccountProvisioningService accountProvisioningService;

    public AdminPeopleController(TeacherRepository teacherRepository,
                                 StudentRepository studentRepository,
                                 SchoolClassRepository schoolClassRepository,
                                 ParentStudentRepository parentStudentRepository,
                                 ClassSubjectRepository classSubjectRepository,
                                 ScoreRepository scoreRepository,
                                 TermResultRepository termResultRepository,
                                 UserRepository userRepository,
                                 AccountProvisioningService accountProvisioningService) {
        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.parentStudentRepository = parentStudentRepository;
        this.classSubjectRepository = classSubjectRepository;
        this.scoreRepository = scoreRepository;
        this.termResultRepository = termResultRepository;
        this.userRepository = userRepository;
        this.accountProvisioningService = accountProvisioningService;
    }

    // ---------------- Teachers ----------------

    @GetMapping("/teachers")
    public List<TeacherDto> teachers() {
        return teacherRepository.findAllByOrderByFirstNameAsc().stream().map(Mapper::teacherDto).toList();
    }

    @PostMapping("/teachers")
    public ResponseEntity<TeacherCreatedDto> createTeacher(@Valid @RequestBody TeacherRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accountProvisioningService.createTeacher(request));
    }

    @PutMapping("/teachers/{id}")
    public TeacherDto updateTeacher(@PathVariable UUID id, @Valid @RequestBody TeacherRequest request) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Teacher not found"));
        teacher.setFirstName(request.firstName());
        teacher.setLastName(request.lastName());
        teacher.setEmail(request.email());
        teacher.setPhone(request.phone());
        teacher.setStaffId(request.staffId());
        teacherRepository.save(teacher);
        return Mapper.teacherDto(teacher);
    }

    @PostMapping("/teachers/{id}/reset-password")
    public ResetPasswordResponse resetTeacherPassword(@PathVariable UUID id) {
        return new ResetPasswordResponse(accountProvisioningService.resetTeacherPassword(id));
    }

    @DeleteMapping("/teachers/{id}")
    @Transactional
    public ResponseEntity<Void> deleteTeacher(@PathVariable UUID id) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Teacher not found"));
        // Unassign the teacher from any class-subject assignments before removing the profile.
        for (ClassSubject classSubject : classSubjectRepository.findByTeacher_Id(id)) {
            classSubject.setTeacher(null);
            classSubjectRepository.save(classSubject);
        }
        User user = teacher.getUser();
        teacherRepository.delete(teacher);
        if (user != null) {
            userRepository.delete(user);
        }
        return ResponseEntity.noContent().build();
    }

    // ---------------- Students ----------------

    @GetMapping("/students")
    public List<StudentDto> students(@RequestParam(required = false) UUID classId,
                                     @RequestParam(required = false) String search) {
        List<Student> students = classId == null
                ? studentRepository.findAllByOrderByLastNameAscFirstNameAsc()
                : studentRepository.findBySchoolClass_Id(classId);
        String term = search == null ? null : search.trim().toLowerCase();
        return students.stream()
                .filter(student -> matches(student, term))
                .map(student -> Mapper.studentDto(student, parentStudentRepository.findByStudent_Id(student.getId())))
                .toList();
    }

    private boolean matches(Student student, String term) {
        if (term == null || term.isEmpty()) {
            return true;
        }
        return contains(student.getAdmissionNumber(), term)
                || contains(student.getFirstName(), term)
                || contains(student.getLastName(), term);
    }

    private boolean contains(String value, String term) {
        return value != null && value.toLowerCase().contains(term);
    }

    @PostMapping("/students")
    public ResponseEntity<StudentDto> createStudent(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accountProvisioningService.createStudent(request));
    }

    @PutMapping("/students/{id}")
    public StudentDto updateStudent(@PathVariable UUID id, @Valid @RequestBody StudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        SchoolClass schoolClass = schoolClassRepository.findById(request.schoolClassId())
                .orElseThrow(() -> new NotFoundException("School class not found"));
        student.setFirstName(request.firstName());
        student.setLastName(request.lastName());
        student.setGender(request.gender());
        student.setDateOfBirth(request.dateOfBirth());
        student.setAdmissionNumber(request.admissionNumber());
        student.setSchoolClass(schoolClass);
        student.setSchoolSection(schoolClass.getSchoolSection());
        studentRepository.save(student);
        return Mapper.studentDto(student, parentStudentRepository.findByStudent_Id(student.getId()));
    }

    @PostMapping("/students/{id}/link-parent")
    public ResponseEntity<Void> linkParent(@PathVariable UUID id, @Valid @RequestBody LinkParentRequest request) {
        accountProvisioningService.linkParentByEmail(id, request.email());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/students/{id}")
    @Transactional
    public ResponseEntity<Void> deleteStudent(@PathVariable UUID id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        // Remove dependent records first to satisfy foreign keys.
        scoreRepository.deleteAll(scoreRepository.findByStudent(student));
        termResultRepository.deleteAll(termResultRepository.findByStudent(student));
        parentStudentRepository.deleteAll(parentStudentRepository.findByStudent(student));
        studentRepository.delete(student);
        return ResponseEntity.noContent().build();
    }
}
