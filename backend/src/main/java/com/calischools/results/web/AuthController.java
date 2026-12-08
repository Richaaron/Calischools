package com.calischools.results.web;

import com.calischools.results.domain.User;
import com.calischools.results.exception.BusinessException;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.UserRepository;
import com.calischools.results.security.JwtService;
import com.calischools.results.security.SecurityUtils;
import com.calischools.results.security.UserPrincipal;
import com.calischools.results.service.LoginAttemptService;
import com.calischools.results.web.dto.ChangePasswordRequest;
import com.calischools.results.web.dto.LoginRequest;
import com.calischools.results.web.dto.LoginResponse;
import com.calischools.results.web.dto.MeResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final LoginAttemptService loginAttemptService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          LoginAttemptService loginAttemptService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.loginAttemptService = loginAttemptService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        if (loginAttemptService.isLocked(request.username())) {
            throw new BusinessException("Too many failed login attempts. Please try again later.");
        }
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        } catch (AuthenticationException ex) {
            loginAttemptService.recordFailure(request.username());
            throw ex;
        }
        loginAttemptService.recordSuccess(request.username());
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal.getUsername(), principal.getRole(), principal.getProfileId());
        return new LoginResponse(token, "Bearer", principal.getUsername(), principal.getRole(),
                principal.isMustChangePassword(), principal.getDisplayName(), principal.getProfileId());
    }

    @PostMapping("/change-password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        UserPrincipal principal = SecurityUtils.currentPrincipal();
        User user = userRepository.findById(principal.getUser().getId())
                .orElseThrow(() -> new NotFoundException("User not found"));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BusinessException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public MeResponse me() {
        UserPrincipal principal = SecurityUtils.currentPrincipal();
        return new MeResponse(principal.getUsername(), principal.getRole(), principal.getDisplayName(),
                principal.isMustChangePassword(), principal.getProfileId());
    }
}
