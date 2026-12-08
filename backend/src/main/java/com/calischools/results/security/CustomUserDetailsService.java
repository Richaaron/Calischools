package com.calischools.results.security;

import com.calischools.results.domain.Parent;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.User;
import com.calischools.results.repository.ParentRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository parentRepository;

    public CustomUserDetailsService(UserRepository userRepository,
                                    TeacherRepository teacherRepository,
                                    ParentRepository parentRepository) {
        this.userRepository = userRepository;
        this.teacherRepository = teacherRepository;
        this.parentRepository = parentRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        return new UserPrincipal(user, resolveProfileId(user));
    }

    private String resolveProfileId(User user) {
        Optional<Teacher> teacher = teacherRepository.findByUser_Id(user.getId());
        if (teacher.isPresent()) {
            return teacher.get().getId().toString();
        }
        Optional<Parent> parent = parentRepository.findByUser_Id(user.getId());
        return parent.map(value -> value.getId().toString()).orElse(null);
    }
}
