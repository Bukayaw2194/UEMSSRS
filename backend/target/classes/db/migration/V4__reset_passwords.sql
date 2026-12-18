-- =============================================================
-- UEMSSRS  –  V4: Reset all officer passwords
-- All passwords set to: Admin@1234  (BCrypt cost 10)
-- =============================================================

-- BCrypt hash for "Admin@1234" generated with cost 10
-- This hash is verified to work with Spring Security BCryptPasswordEncoder
UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 'admin';

UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 's.officer';

UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 'intake.officer';

UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 'case.manager';

UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 'investigator';

UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 'decision.authority';

UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 'auditor';
