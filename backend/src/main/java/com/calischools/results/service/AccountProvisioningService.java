package com.calischools.results.service;

import com.calischools.results.domain.Parent;
import com.calischools.results.domain.ParentStudent;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.User;
import com.calischools.results.domain.enums.Role;
import com.calischools.results.exception.BusinessException;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ParentRepository;
import com.calischools.results.repository.ParentStudentRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.UserRepository;
import com.calischools.results.web.dto.ParentInfoRequest;
import com.calischools.results.web.dto.StudentDto;
import com.calischools.results.web.dto.StudentRequest;
import com.calischools.results.web.dto.TeacherCreatedDto;
import com.calischools.results.web.dto.TeacherRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AccountProvisioningService {

    private static final String UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijkmnpqrstuvwxyz";
    private static final String DIGITS = "23456789";
    private static final String SYMBOLS = "!@#$%&*";
    private static final String ALL = UPPER + LOWER + DIGITS + SYMBOLS;

    private final SecureRandom random = new SecureRandom();

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository parentRepository;
    private final StudentRepository studentRepository;
    private final ParentStudentRepository parentStudentRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountProvisioningService(UserRepository userRepository,
                                      TeacherRepository teacherRepository,
                                      ParentRepository parentRepository,
                                      StudentRepository studentRepository,
                                      ParentStudentRepository parentStudentRepository,
                                      SchoolClassRepository schoolClassRepository,
                                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.teacherRepository = teacherRepository;
        this.parentRepository = parentRepository;
        this.studentRepository = studentRepository;
        this.parentStudentRepository = parentStudentRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public TeacherCreatedDto createTeacher(TeacherRequest request) {
        if (userRepository.existsByUsernameIgnoreCase(request.email())) {
            throw new BusinessException("Email already registered");
        }
        if (teacherRepository.existsByStaffId(request.staffId())) {
            throw new BusinessException("Staff ID already registered");
        }
        String tempPassword = generateTemporaryPassword();

        User user = new User();
        user.setUsername(request.email());
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setRole(Role.TEACHER);
        user.setEnabled(true);
        user.setMustChangePassword(true);
        user.setDisplayName((request.firstName() + " " + (request.lastName() == null ? "" : request.lastName())).trim());
        userRepository.save(user);

        Teacher teacher = new Teacher();
        teacher.setUser(user);
        teacher.setStaffId(request.staffId());
        teacher.setFirstName(request.firstName());
        teacher.setLastName(request.lastName());
        teacher.setEmail(request.email());
        teacher.setPhone(request.phone());
        teacherRepository.save(teacher);

        return new TeacherCreatedDto(teacher.getId(), user.getId(), teacher.getFirstName(), teacher.getLastName(),
                teacher.getEmail(), teacher.getPhone(), teacher.getStaffId(), tempPassword);
    }

    @Transactional
    public StudentDto createStudent(StudentRequest request) {
        if (studentRepository.existsByAdmissionNumber(request.admissionNumber())) {
            throw new BusinessException("Admission number already registered");
        }
        SchoolClass schoolClass = schoolClassRepository.findById(request.schoolClassId())
                .orElseThrow(() -> new NotFoundException("School class not found"));

        Student student = new Student();
        student.setAdmissionNumber(request.admissionNumber());
        student.setFirstName(request.firstName());
        student.setLastName(request.lastName());
        student.setGender(request.gender());
        student.setDateOfBirth(request.dateOfBirth());
        student.setSchoolClass(schoolClass);
        student.setSchoolSection(schoolClass.getSchoolSection());
        student.setStatus("ACTIVE");
        studentRepository.save(student);

        Boolean parentAccountCreated = null;
        String temporaryPassword = null;

        ParentInfoRequest parentInfo = request.parent();
        if (parentInfo != null) {
            Parent parent = findExistingParent(parentInfo).orElse(null);
            if (parent == null) {
                String tempPassword = generateTemporaryPassword();
                User parentUser = new User();
                parentUser.setUsername(resolveParentUsername(parentInfo));
                parentUser.setPassword(passwordEncoder.encode(tempPassword));
                parentUser.setRole(Role.PARENT);
                parentUser.setEnabled(true);
                parentUser.setMustChangePassword(true);
                parentUser.setDisplayName((parentInfo.firstName() + " " + (parentInfo.lastName() == null ? "" : parentInfo.lastName())).trim());
                userRepository.save(parentUser);

                parent = new Parent();
                parent.setUser(parentUser);
                parent.setFirstName(parentInfo.firstName());
                parent.setLastName(parentInfo.lastName());
                parent.setEmail(parentInfo.email());
                parent.setPhone(parentInfo.phone());
                parentRepository.save(parent);

                parentAccountCreated = true;
                temporaryPassword = tempPassword;
            } else {
                parentAccountCreated = false;
            }
            linkParentToStudent(parent, student, parentInfo.relationship());
        }

        List<ParentStudent> links = parentStudentRepository.findByStudent_Id(student.getId());
        StudentDto base = Mapper.studentDto(student, links);
        return new StudentDto(base.id(), base.admissionNumber(), base.firstName(), base.lastName(), base.gender(),
                base.dateOfBirth(), base.schoolSection(), base.schoolClassId(), base.schoolClassName(),
                base.parents(), parentAccountCreated, temporaryPassword);
    }

    private String resolveParentUsername(ParentInfoRequest parentInfo) {
        if (parentInfo.email() != null && !parentInfo.email().isBlank()) {
            return parentInfo.email();
        }
        if (parentInfo.phone() != null && !parentInfo.phone().isBlank()) {
            return parentInfo.phone();
        }
        return "parent-" + UUID.randomUUID();
    }

    private Optional<Parent> findExistingParent(ParentInfoRequest parentInfo) {
        if (parentInfo.email() != null && !parentInfo.email().isBlank()) {
            Optional<Parent> byEmail = parentRepository.findByEmailIgnoreCase(parentInfo.email());
            if (byEmail.isPresent()) {
                return byEmail;
            }
        }
        if (parentInfo.phone() != null && !parentInfo.phone().isBlank()) {
            return parentRepository.findByPhone(parentInfo.phone());
        }
        return Optional.empty();
    }

    private void linkParentToStudent(Parent parent, Student student, String relationship) {
        if (parentStudentRepository.existsByParent_IdAndStudent_Id(parent.getId(), student.getId())) {
            return;
        }
        ParentStudent link = new ParentStudent();
        link.setParent(parent);
        link.setStudent(student);
        link.setRelationship(relationship == null || relationship.isBlank() ? "Guardian" : relationship);
        parentStudentRepository.save(link);
    }

    @Transactional
    public String resetTeacherPassword(UUID teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new NotFoundException("Teacher not found"));
        User user = teacher.getUser();
        String tempPassword = generateTemporaryPassword();
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setMustChangePassword(true);
        userRepository.save(user);
        return tempPassword;
    }

    @Transactional
    public String resetParentPassword(UUID parentId) {
        Parent parent = parentRepository.findById(parentId)
                .orElseThrow(() -> new NotFoundException("Parent not found"));
        User user = parent.getUser();
        String tempPassword = generateTemporaryPassword();
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setMustChangePassword(true);
        userRepository.save(user);
        return tempPassword;
    }

    @Transactional
    public UUID linkParentByEmail(UUID studentId, String email) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        Parent parent = parentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("Parent not found with email: " + email));
        linkParentToStudent(parent, student, "Guardian");
        return parent.getId();
    }

    public String generateTemporaryPassword() {
        char[] chars = new char[10];
        chars[0] = UPPER.charAt(random.nextInt(UPPER.length()));
        chars[1] = LOWER.charAt(random.nextInt(LOWER.length()));
        chars[2] = DIGITS.charAt(random.nextInt(DIGITS.length()));
        chars[3] = SYMBOLS.charAt(random.nextInt(SYMBOLS.length()));
        for (int i = 4; i < chars.length; i++) {
            chars[i] = ALL.charAt(random.nextInt(ALL.length()));
        }
        for (int i = chars.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            char tmp = chars[i];
            chars[i] = chars[j];
            chars[j] = tmp;
        }
        return new String(chars);
    }
}
