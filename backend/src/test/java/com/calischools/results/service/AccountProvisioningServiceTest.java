package com.calischools.results.service;

import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.User;
import com.calischools.results.domain.enums.Gender;
import com.calischools.results.domain.enums.Role;
import com.calischools.results.repository.ParentRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.UserRepository;
import com.calischools.results.web.dto.ParentInfoRequest;
import com.calischools.results.web.dto.StudentDto;
import com.calischools.results.web.dto.StudentRequest;
import com.calischools.results.web.dto.TeacherCreatedDto;
import com.calischools.results.web.dto.TeacherRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles("test")
class AccountProvisioningServiceTest {

    @Autowired
    private AccountProvisioningService accountProvisioningService;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ParentRepository parentRepository;
    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Test
    void creatingTeacherCreatesTeacherUserWithMustChangePassword() {
        TeacherRequest request = new TeacherRequest("Ada", "Obi", "ada.obi@test.com", "08030000000", "STF-1001");

        TeacherCreatedDto created = accountProvisioningService.createTeacher(request);

        assertNotNull(created.id());
        assertNotNull(created.temporaryPassword());
        assertFalse(created.temporaryPassword().isBlank());

        User user = userRepository.findByUsernameIgnoreCase("ada.obi@test.com").orElseThrow();
        assertEquals(Role.TEACHER, user.getRole());
        assertTrue(user.isMustChangePassword());
        assertTrue(user.isEnabled());
    }

    @Test
    void siblingsShareOneParentAccount() {
        SchoolClass schoolClass = schoolClassRepository.findAllByOrderByLevelAsc().get(0);

        ParentInfoRequest parentInfo = new ParentInfoRequest("Grace", "Eze", "grace.eze@test.com", "08011112222", "Mother");

        StudentRequest first = new StudentRequest("Child", "One", Gender.MALE, LocalDate.of(2015, 5, 1),
                "ADM-2001", schoolClass.getId(), parentInfo);
        StudentDto firstResult = accountProvisioningService.createStudent(first);

        assertEquals(Boolean.TRUE, firstResult.parentAccountCreated());
        assertNotNull(firstResult.temporaryPassword());
        assertEquals(1, firstResult.parents().size());

        StudentRequest second = new StudentRequest("Child", "Two", Gender.FEMALE, LocalDate.of(2017, 8, 12),
                "ADM-2002", schoolClass.getId(), parentInfo);
        StudentDto secondResult = accountProvisioningService.createStudent(second);

        assertEquals(Boolean.FALSE, secondResult.parentAccountCreated());
        assertNull(secondResult.temporaryPassword());
        assertEquals(1, secondResult.parents().size());

        List<com.calischools.results.domain.Parent> parents = parentRepository.findAll().stream()
                .filter(p -> "grace.eze@test.com".equalsIgnoreCase(p.getEmail()))
                .toList();
        assertEquals(1, parents.size());

        long linkedStudents = studentRepository.findAll().stream()
                .filter(s -> s.getAdmissionNumber().equals("ADM-2001") || s.getAdmissionNumber().equals("ADM-2002"))
                .count();
        assertEquals(2, linkedStudents);
    }
}
