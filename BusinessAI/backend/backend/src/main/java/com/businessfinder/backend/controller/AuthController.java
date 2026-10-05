package com.businessfinder.backend.controller;

import com.businessfinder.backend.dto.AuthResponse;
import com.businessfinder.backend.dto.LoginRequest;
import com.businessfinder.backend.dto.RegisterRequest;
import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.service.CustomUserDetailsService;
import com.businessfinder.backend.service.JwtService;
import com.businessfinder.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CustomUserDetailsService customUserDetailsService;

    public AuthController(
            UserService userService,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            CustomUserDetailsService customUserDetailsService) {

        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.customUserDetailsService = customUserDetailsService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());

        userService.registerUser(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("User registered successfully. Please check your email to verify your account.");
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        userService.verifyEmail(token);
        return ResponseEntity.ok(Map.of("message", "Email verified successfully."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required.");
        }
        try {
            userService.generatePasswordResetToken(email);
        } catch (Exception e) {
            // We usually return 200 even if not found to prevent email enumeration,
            // but for simplicity we let the exception handler deal with it.
        }
        return ResponseEntity.ok(Map.of("message", "If that email is registered, a password reset link has been sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");
        if (token == null || newPassword == null) {
            return ResponseEntity.badRequest().body("Token and newPassword are required.");
        }
        userService.resetPassword(token, newPassword);
        return ResponseEntity.ok(Map.of("message", "Password reset successfully. You can now login."));
    }

    /**
     * Normal user login. Returns the role so the frontend can route correctly.
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {

        User user = authenticate(request);
        String token = issueToken(request.getEmail());

        return ResponseEntity.ok(new AuthResponse(
                token,
                "Login successful",
                user.getRole(),
                user.getFullName(),
                user.getEmail()));
    }

    /**
     * Admin panel login. Same credential check as a normal login, but the account
     * MUST carry an ADMIN or SUPER_ADMIN role. A normal user with correct
     * credentials is rejected with 403 — this is the check the old client-side
     * login was missing entirely.
     */
    @PostMapping("/admin-login")
    public ResponseEntity<AuthResponse> adminLogin(@Valid @RequestBody LoginRequest request) {

        User user = authenticate(request);
        requireRole(user, List.of("ADMIN", "SUPER_ADMIN"));

        String token = issueToken(request.getEmail());

        return ResponseEntity.ok(new AuthResponse(
                token,
                "Admin login successful",
                user.getRole(),
                user.getFullName(),
                user.getEmail()));
    }

    /**
     * Super admin panel login. Only SUPER_ADMIN is accepted here — a plain
     * ADMIN cannot cross over into the super admin panel.
     */
    @PostMapping("/super-admin-login")
    public ResponseEntity<AuthResponse> superAdminLogin(@Valid @RequestBody LoginRequest request) {

        User user = authenticate(request);
        requireRole(user, List.of("SUPER_ADMIN"));

        String token = issueToken(request.getEmail());

        return ResponseEntity.ok(new AuthResponse(
                token,
                "Super admin login successful",
                user.getRole(),
                user.getFullName(),
                user.getEmail()));
    }

    /**
     * Returns the currently authenticated user. The frontend calls this on load
     * to confirm a stored token is still valid and still carries the right role.
     */
    @GetMapping("/me")
    public ResponseEntity<Map<String, String>> me(Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated.");
        }

        User user = userService.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found."));

        return ResponseEntity.ok(Map.of(
                "email", user.getEmail(),
                "fullName", user.getFullName() != null ? user.getFullName() : "",
                "role", user.getRole() != null ? user.getRole() : "USER",
                "plan", user.getPlan() != null ? user.getPlan() : "Free",
                "status", user.getStatus() != null ? user.getStatus() : "Active"));
    }

    // ── helpers ──────────────────────────────────────────────────────────

    private User authenticate(LoginRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String password = request.getPassword() != null ? request.getPassword() : "";

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, password));
        } catch (BadCredentialsException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        return userService.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid email or password."));
    }

    private void requireRole(User user, List<String> allowedRoles) {

        if (user.getRole() == null || !allowedRoles.contains(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "This account does not have panel access.");
        }
    }

    private String issueToken(String email) {
        String normEmail = email != null ? email.trim().toLowerCase() : "";
        UserDetails userDetails = customUserDetailsService.loadUserByUsername(normEmail);
        return jwtService.generateToken(userDetails);
    }
}
