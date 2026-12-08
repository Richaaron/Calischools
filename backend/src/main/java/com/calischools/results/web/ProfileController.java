package com.calischools.results.web;

import com.calischools.results.domain.Parent;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.User;
import com.calischools.results.domain.enums.Role;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ParentRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.UserRepository;
import com.calischools.results.security.SecurityUtils;
import com.calischools.results.security.UserPrincipal;
import com.calischools.results.web.dto.ProfileDto;
import com.calischools.results.web.dto.ProfileUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository parentRepository;

    public ProfileController(UserRepository userRepository,
                             TeacherRepository teacherRepository,
                             ParentRepository parentRepository) {
        this.userRepository = userRepository;
        this.teacherRepository = teacherRepository;
        this.parentRepository = parentRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ProfileDto profile() {
        return toDto(currentUser());
    }

    @PutMapping
    @Transactional
    public ProfileDto update(@Valid @RequestBody ProfileUpdateRequest request) {
        User user = currentUser();
        user.setDisplayName(request.displayName());
        userRepository.save(user);

        if (user.getRole() == Role.TEACHER) {
            teacherRepository.findByUser_Id(user.getId()).ifPresent(teacher -> {
                teacher.setFirstName(request.firstName());
                teacher.setLastName(request.lastName());
                teacher.setPhone(request.phone());
                teacherRepository.save(teacher);
            });
        } else if (user.getRole() == Role.PARENT) {
            parentRepository.findByUser_Id(user.getId()).ifPresent(parent -> {
                parent.setFirstName(request.firstName());
                parent.setLastName(request.lastName());
                parent.setPhone(request.phone());
                parentRepository.save(parent);
            });
        }
        return toDto(user);
    }

    private User currentUser() {
        UserPrincipal principal = SecurityUtils.currentPrincipal();
        return userRepository.findById(principal.getUser().getId())
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    private ProfileDto toDto(User user) {
        String firstName = null;
        String lastName = null;
        String email = null;
        String phone = null;
        if (user.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUser_Id(user.getId()).orElse(null);
            if (teacher != null) {
                firstName = teacher.getFirstName();
                lastName = teacher.getLastName();
                email = teacher.getEmail();
                phone = teacher.getPhone();
            }
        } else if (user.getRole() == Role.PARENT) {
            Parent parent = parentRepository.findByUser_Id(user.getId()).orElse(null);
            if (parent != null) {
                firstName = parent.getFirstName();
                lastName = parent.getLastName();
                email = parent.getEmail();
                phone = parent.getPhone();
            }
        }
        return new ProfileDto(user.getRole().name(), user.getUsername(), user.getDisplayName(),
                firstName, lastName, email, phone);
    }
}
