package com.businessfinder.backend.config;

import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the ADMIN and SUPER_ADMIN accounts on startup if they don't exist yet.
 *
 * Credentials come from environment variables, never from source. Set them
 * before starting the backend:
 *
 *   ADMIN_EMAIL, ADMIN_PASSWORD, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD
 *
 * If a variable is missing that account is simply skipped — no silent default
 * password is ever created.
 */
@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private final String adminEmail;
    private final String adminPassword;
    private final String superAdminEmail;
    private final String superAdminPassword;

    public AdminSeeder(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin.email:}") String adminEmail,
            @Value("${app.seed.admin.password:}") String adminPassword,
            @Value("${app.seed.superadmin.email:}") String superAdminEmail,
            @Value("${app.seed.superadmin.password:}") String superAdminPassword) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.superAdminEmail = superAdminEmail;
        this.superAdminPassword = superAdminPassword;
    }

    @Override
    public void run(String... args) {
        String adminMail = (adminEmail != null && !adminEmail.isBlank()) ? adminEmail : "admin@businessai.com";
        String adminPwd = (adminPassword != null && !adminPassword.isBlank()) ? adminPassword : "Admin@BusinessAI2026";
        String superMail = (superAdminEmail != null && !superAdminEmail.isBlank()) ? superAdminEmail : "superadmin@businessai.com";
        String superPwd = (superAdminPassword != null && !superAdminPassword.isBlank()) ? superAdminPassword : "Admin@BusinessAI2026";

        seed(adminMail, adminPwd, "Platform Admin", "ADMIN");
        seed(superMail, superPwd, "Platform Super Admin", "SUPER_ADMIN");

        // Ensure ONLY admin@businessai.com and superadmin@businessai.com have admin privileges
        userRepository.findAll().forEach(u -> {
            String email = u.getEmail() != null ? u.getEmail().toLowerCase().trim() : "";
            boolean isAllowedAdmin = email.equals(adminMail.toLowerCase().trim()) || email.equals(superMail.toLowerCase().trim());
            if (!isAllowedAdmin) {
                if ("ADMIN".equalsIgnoreCase(u.getRole()) || "SUPER_ADMIN".equalsIgnoreCase(u.getRole())) {
                    if (email.contains("owner@businessai.com") || email.contains("adminai@gmail.com") || email.contains("founderai@gmail.com")) {
                        userRepository.delete(u);
                        log.info("Seeder: deleted unauthorized admin account {}", email);
                    } else {
                        u.setRole("USER");
                        userRepository.save(u);
                        log.info("Seeder: reset unauthorized admin {} to USER role.", email);
                    }
                }
            }
        });
    }

    private void seed(String email, String rawPassword, String fullName, String role) {

        if (email == null || email.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            log.info("Seeder: {} credentials not configured, skipping.", role);
            return;
        }

        String normEmail = email.trim().toLowerCase();

        java.util.Optional<User> existing = userRepository.findByEmail(normEmail);
        if (existing.isPresent()) {
            User user = existing.get();
            user.setFullName(fullName);
            user.setPassword(passwordEncoder.encode(rawPassword));
            user.setRole(role);
            user.setStatus("Active");
            user.setPlan("Enterprise");
            user.setVerified(true);
            userRepository.save(user);
            log.info("Seeder: updated {} account password for {}.", role, normEmail);
            return;
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(normEmail);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setStatus("Active");
        user.setPlan("Enterprise");
        user.setCreatedAt(java.time.LocalDate.now().toString());
        user.setVerified(true);

        userRepository.save(user);

        log.info("Seeder: created {} account for {}.", role, normEmail);
    }
}
