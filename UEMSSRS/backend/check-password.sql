-- Check existing officers
SELECT username, email, role, is_active, 
       substring(password_hash, 1, 20) || '...' as password_preview
FROM officers
ORDER BY role, username;
