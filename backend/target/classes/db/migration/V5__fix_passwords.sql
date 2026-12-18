-- =============================================================
-- UEMSSRS  –  V5: Fix passwords with BCrypt cost 12
-- Password: Admin@1234  (BCrypt cost 12 to match SecurityConfig)
-- =============================================================

-- BCrypt hash for "Admin@1234" with cost 12
UPDATE officers
SET password_hash = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdGBEJ3v5EoVsLm'
WHERE username IN ('admin', 's.officer', 'intake.officer', 'case.manager', 'investigator', 'decision.authority', 'auditor');
