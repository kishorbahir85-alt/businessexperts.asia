package com.businessfinder.backend.controller;

import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/**
 * Admin-only user management API.
 * All routes under /api/admin/** require ADMIN or SUPER_ADMIN role (SecurityConfig).
 */
@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    private boolean isSuperAdmin(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));
    }

    /** GET /api/admin/users — list all registered users */
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listUsers() {
        List<User> users = userService.getAllUsers();
        List<Map<String, Object>> result = users.stream().map(u -> Map.<String, Object>of(
                "id",        u.getId(),
                "fullName",  u.getFullName(),
                "email",     u.getEmail(),
                "role",      u.getRole(),
                "status",    u.getStatus(),
                "plan",      u.getPlan(),
                "createdAt", u.getCreatedAt() != null ? u.getCreatedAt() : ""
        )).toList();
        return ResponseEntity.ok(result);
    }

    /** POST /api/admin/users — admin creates a new user */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createUser(
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        String fullName = body.getOrDefault("fullName", "").trim();
        String email    = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "Admin@1234");
        String role     = body.getOrDefault("role", "USER").trim().toUpperCase();
        String plan     = body.getOrDefault("plan", "Free").trim();

        if (fullName.isBlank() || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "fullName and email are required."));
        }

        // Only SUPER_ADMIN can create SUPER_ADMIN accounts
        if ("SUPER_ADMIN".equalsIgnoreCase(role) && !isSuperAdmin(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can create SUPER_ADMIN accounts.");
        }

        User user = userService.createUser(fullName, email, password, role, plan);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id",       user.getId(),
                "fullName", user.getFullName(),
                "email",    user.getEmail(),
                "role",     user.getRole(),
                "status",   user.getStatus(),
                "plan",     user.getPlan()
        ));
    }

    /** PATCH /api/admin/users/{id}/status — Active or Suspended */
    @PatchMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        User targetUser = userService.getUserById(id);
        if ("SUPER_ADMIN".equalsIgnoreCase(targetUser.getRole()) && !isSuperAdmin(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can change the status of a SUPER_ADMIN account.");
        }

        String status = body.getOrDefault("status", "Active");
        User user = userService.updateUserStatus(id, status);
        return ResponseEntity.ok(Map.of(
                "id",     user.getId(),
                "status", user.getStatus(),
                "email",  user.getEmail()
        ));
    }

    /** PATCH /api/admin/users/{id}/role */
    @PatchMapping("/{id}/role")
    public ResponseEntity<Map<String, Object>> updateRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        String targetRole = body.getOrDefault("role", "USER").trim().toUpperCase();
        User targetUser = userService.getUserById(id);

        // Security check: Only SUPER_ADMIN can assign SUPER_ADMIN or modify existing SUPER_ADMIN accounts
        if (("SUPER_ADMIN".equalsIgnoreCase(targetRole) || "SUPER_ADMIN".equalsIgnoreCase(targetUser.getRole()))
                && !isSuperAdmin(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can grant or modify SUPER_ADMIN roles.");
        }

        User user = userService.updateUserRole(id, targetRole);
        return ResponseEntity.ok(Map.of(
                "id",   user.getId(),
                "role", user.getRole()
        ));
    }

    /** PATCH /api/admin/users/{id}/plan */
    @PatchMapping("/{id}/plan")
    public ResponseEntity<Map<String, Object>> updatePlan(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String plan = body.getOrDefault("plan", "Free");
        User user = userService.updateUserPlan(id, plan);
        return ResponseEntity.ok(Map.of(
                "id",   user.getId(),
                "plan", user.getPlan()
        ));
    }

    /** DELETE /api/admin/users/{id} */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        User targetUser = userService.getUserById(id);
        if ("SUPER_ADMIN".equalsIgnoreCase(targetUser.getRole()) && !isSuperAdmin(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can delete a SUPER_ADMIN account.");
        }

        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully."));
    }
}
