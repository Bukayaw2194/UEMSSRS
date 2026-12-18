-- Reset s.officer password to: Password123
-- BCrypt hash generated with cost 10
UPDATE officers
SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh2y'
WHERE username = 's.officer';

-- Verify the update
SELECT username, role, is_active FROM officers WHERE username = 's.officer';
