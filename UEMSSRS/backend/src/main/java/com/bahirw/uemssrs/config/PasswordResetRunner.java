package com.bahirw.uemssrs.config;

import com.bahirw.uemssrs.entity.Officer;
import com.bahirw.uemssrs.repository.OfficerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Development runner — resets ALL officer passwords to "Admin@1234" on every
 * startup so the system works regardless of what hash is stored in the DB.
 * DISABLE THIS IN PRODUCTION by setting env var RESET_ADMIN_PASSWORD=false
 */
@Component
public class PasswordResetRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetRunner.class);

    private final OfficerRepository officerRepository;
    private final PasswordEncoder passwordEncoder;

    public PasswordResetRunner(OfficerRepository officerRepository,
                               PasswordEncoder passwordEncoder) {
        this.officerRepository = officerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Skip only if explicitly disabled
        String flag = System.getenv("RESET_ADMIN_PASSWORD");
        if ("false".equalsIgnoreCase(flag)) {
            return;
        }

        String newHash = passwordEncoder.encode("Admin@1234");

        List<Officer> officers = officerRepository.findAll();
        for (Officer officer : officers) {
            officer.setPasswordHash(newHash);
            officerRepository.save(officer);
            log.warn("Password reset to Admin@1234 for user: {}", officer.getUsername());
        }

        log.warn("=== ALL OFFICER PASSWORDS RESET TO: Admin@1234 ===");
        log.warn("=== SET env RESET_ADMIN_PASSWORD=false in production ===");
    }
}
