-- =============================================================
-- UEMSSRS  –  V3: New Role System Migration
-- =============================================================
-- Extends the system from OFFICER/SENIOR_OFFICER/ADMIN roles to
-- the full 7-role RBAC model required by the redesigned dashboard.

-- Add new role constraint values by altering the check or just updating
-- existing check is not enforced at DB level (application-level enum).

-- Update existing ADMIN → SYSTEM_ADMINISTRATOR
UPDATE officers SET role = 'SYSTEM_ADMINISTRATOR' WHERE role = 'ADMIN';

-- Update existing SENIOR_OFFICER → CASE_MANAGER
UPDATE officers SET role = 'CASE_MANAGER' WHERE role = 'SENIOR_OFFICER';

-- Update existing OFFICER → INTAKE_OFFICER
UPDATE officers SET role = 'INTAKE_OFFICER' WHERE role = 'OFFICER';

-- Add sample officers for each new role (passwords: Officer@1234)
INSERT INTO officers (username, email, password_hash, full_name, role, is_active)
VALUES
  ('intake.officer',
   'intake.officer@bdu.edu.et',
   '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC.jxPOV.c2tKZbf3zoa',
   'Intake Officer One',
   'INTAKE_OFFICER',
   TRUE),
  ('case.manager',
   'case.manager@bdu.edu.et',
   '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC.jxPOV.c2tKZbf3zoa',
   'Case Manager One',
   'CASE_MANAGER',
   TRUE),
  ('investigator',
   'investigator@bdu.edu.et',
   '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC.jxPOV.c2tKZbf3zoa',
   'Investigator One',
   'INVESTIGATOR',
   TRUE),
  ('decision.authority',
   'decision.authority@bdu.edu.et',
   '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC.jxPOV.c2tKZbf3zoa',
   'Decision Authority One',
   'DECISION_AUTHORITY',
   TRUE),
  ('auditor',
   'auditor@bdu.edu.et',
   '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC.jxPOV.c2tKZbf3zoa',
   'System Auditor',
   'AUDITOR',
   TRUE)
ON CONFLICT (username) DO NOTHING;
