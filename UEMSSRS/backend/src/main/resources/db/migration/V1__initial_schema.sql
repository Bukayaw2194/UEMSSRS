-- =============================================================
-- UEMSSRS / Bahirw  –  Initial Database Schema  (PostgreSQL)
-- =============================================================

-- ---- Officers (authenticated staff) -------------------------
CREATE TABLE officers (
    id            BIGSERIAL    PRIMARY KEY,
    username      VARCHAR(100) NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(255) NOT NULL,
    role          VARCHAR(50)  NOT NULL DEFAULT 'OFFICER',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---- Misconduct categories -----------------------------------
CREATE TABLE categories (
    id          BIGSERIAL    PRIMARY KEY,
    code        VARCHAR(50)  NOT NULL UNIQUE,
    label       VARCHAR(255) NOT NULL,
    description TEXT,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ---- Reports -------------------------------------------------
CREATE TABLE reports (
    id                  BIGSERIAL     PRIMARY KEY,
    case_reference      VARCHAR(20)   NOT NULL UNIQUE,
    access_code_hash    VARCHAR(255)  NOT NULL,
    is_anonymous        BOOLEAN       NOT NULL DEFAULT TRUE,
    reporter_name       VARCHAR(255),
    reporter_email      VARCHAR(255),
    reporter_phone      VARCHAR(50),
    category_id         BIGINT        NOT NULL REFERENCES categories(id),
    incident_date       DATE,
    incident_location   VARCHAR(500),
    people_involved     TEXT,
    description         TEXT          NOT NULL,
    status              VARCHAR(50)   NOT NULL DEFAULT 'SUBMITTED',
    assigned_to         BIGINT        REFERENCES officers(id),
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ---- Evidence attachments ------------------------------------
CREATE TABLE evidence_files (
    id              BIGSERIAL     PRIMARY KEY,
    report_id       BIGINT        NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    original_name   VARCHAR(500)  NOT NULL,
    stored_name     VARCHAR(500)  NOT NULL UNIQUE,
    mime_type       VARCHAR(100)  NOT NULL,
    file_size_bytes BIGINT        NOT NULL,
    uploaded_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ---- Case notes (officer-only) ------------------------------
CREATE TABLE case_notes (
    id          BIGSERIAL   PRIMARY KEY,
    report_id   BIGINT      NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    officer_id  BIGINT      REFERENCES officers(id),
    note_text   TEXT        NOT NULL,
    is_internal BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---- Status history -----------------------------------------
CREATE TABLE status_history (
    id          BIGSERIAL     PRIMARY KEY,
    report_id   BIGINT        NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    officer_id  BIGINT        REFERENCES officers(id),
    from_status VARCHAR(50),
    to_status   VARCHAR(50)   NOT NULL,
    changed_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    comment     VARCHAR(1000)
);

-- ---- Audit log ----------------------------------------------
CREATE TABLE audit_log (
    id           BIGSERIAL     PRIMARY KEY,
    actor_type   VARCHAR(20)   NOT NULL,
    actor_id     VARCHAR(255),
    action       VARCHAR(100)  NOT NULL,
    target_type  VARCHAR(100),
    target_id    VARCHAR(255),
    ip_address   VARCHAR(45),
    user_agent   VARCHAR(500),
    occurred_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    detail       VARCHAR(1000)
);

-- ---- Indexes ------------------------------------------------
CREATE INDEX idx_reports_status        ON reports(status);
CREATE INDEX idx_reports_assigned_to   ON reports(assigned_to);
CREATE INDEX idx_reports_created_at    ON reports(created_at DESC);
CREATE INDEX idx_reports_category      ON reports(category_id);
CREATE INDEX idx_case_notes_report     ON case_notes(report_id);
CREATE INDEX idx_audit_actor           ON audit_log(actor_id);
CREATE INDEX idx_audit_occurred_at     ON audit_log(occurred_at DESC);
CREATE INDEX idx_evidence_report       ON evidence_files(report_id);
CREATE INDEX idx_status_history_report ON status_history(report_id);
