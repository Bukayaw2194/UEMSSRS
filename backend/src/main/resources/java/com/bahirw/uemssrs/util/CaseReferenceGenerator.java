package com.bahirw.uemssrs.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.Year;

/**
 * Generates case references in the format BHR-YYYY-XXXXX
 * where XXXXX is a random alphanumeric string — no personal information.
 */
@Component
public class CaseReferenceGenerator {

    // Excludes 0, O, 1, I to avoid ambiguity
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int SUFFIX_LENGTH = 5;
    private final SecureRandom random = new SecureRandom();

    public String generate() {
        int year = Year.now().getValue();
        StringBuilder sb = new StringBuilder("BHR-").append(year).append("-");
        for (int i = 0; i < SUFFIX_LENGTH; i++) {
            sb.append(CHARS.charAt(random.nextInt(CHARS.length())));
        }
        return sb.toString();
    }

    /**
     * Generates a secure random access code (12 alphanumeric chars).
     * Shown to the reporter exactly once and stored only as a BCrypt hash.
     */
    public String generateAccessCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 12; i++) {
            sb.append(CHARS.charAt(random.nextInt(CHARS.length())));
        }
        return sb.toString();
    }
}
