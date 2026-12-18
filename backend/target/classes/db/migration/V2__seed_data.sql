-- =============================================================
-- UEMSSRS / Bahirw  –  Seed Data  (PostgreSQL)
-- =============================================================

-- Misconduct categories
INSERT INTO categories (code, label, description) VALUES
  ('HARASSMENT',         'Harassment',            'Unwanted behaviour that violates dignity or creates a hostile environment.'),
  ('SEXUAL_MISCONDUCT',  'Sexual Misconduct',      'Unwanted sexual attention, assault, or related conduct.'),
  ('DISCRIMINATION',     'Discrimination',         'Unfair treatment based on protected characteristics such as race, gender, religion, or disability.'),
  ('BULLYING',           'Bullying',               'Repeated aggressive behaviour intended to intimidate or harm.'),
  ('CORRUPTION',         'Corruption / Fraud',     'Bribery, misuse of funds, academic fraud, or abuse of position.'),
  ('SAFEGUARDING',       'Safeguarding Concern',   'Risk of harm to a child, young person, or vulnerable adult.'),
  ('DATA_BREACH',        'Data / Privacy Breach',  'Unauthorised access to or disclosure of personal data.'),
  ('RESEARCH_MISCONDUCT','Research Misconduct',    'Falsification, fabrication, or plagiarism in research.'),
  ('STAFF_MISCONDUCT',   'Staff Misconduct',       'Conduct by staff that breaches university policy or professional standards.'),
  ('OTHER',              'Other',                  'An issue not covered by the categories above.')
ON CONFLICT (code) DO NOTHING;

-- Default admin officer
-- Password: Admin@1234  (bcrypt, cost 12) — CHANGE IN PRODUCTION
INSERT INTO officers (username, email, password_hash, full_name, role, is_active) VALUES
  ('admin',
   'admin@bdu.edu.et',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdGBEJ3v5EoVsLm',
   'System Administrator',
   'ADMIN',
   TRUE)
ON CONFLICT (username) DO NOTHING;

-- Sample senior officer
-- Password: Officer@1234  (bcrypt, cost 12)
INSERT INTO officers (username, email, password_hash, full_name, role, is_active) VALUES
  ('s.officer',
   's.officer@bdu.edu.et',
   '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC.jxPOV.c2tKZbf3zoa',
   'Senior Safeguarding Officer',
   'SENIOR_OFFICER',
   TRUE)
ON CONFLICT (username) DO NOTHING;
