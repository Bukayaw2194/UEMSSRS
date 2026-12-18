import React from 'react'

const STATUS_MAP = {
  SUBMITTED:    { label: 'Submitted',     cls: 'adm-badge--submitted',     icon: '📥' },
  UNDER_REVIEW: { label: 'Under Review',  cls: 'adm-badge--review',        icon: '🔍' },
  ASSIGNED:     { label: 'Assigned',      cls: 'adm-badge--assigned',      icon: '👤' },
  INVESTIGATING:{ label: 'Investigating', cls: 'adm-badge--investigating',  icon: '🔎' },
  RESOLVED:     { label: 'Resolved',      cls: 'adm-badge--resolved',      icon: '✅' },
  CLOSED:       { label: 'Closed',        cls: 'adm-badge--closed',        icon: '🔒' },
}

const ROLE_MAP = {
  REPORTER:            { label: 'Reporter',            cls: 'adm-badge--reporter'    },
  INTAKE_OFFICER:      { label: 'Intake Officer',      cls: 'adm-badge--intake'      },
  CASE_MANAGER:        { label: 'Case Manager',        cls: 'adm-badge--case-manager'},
  INVESTIGATOR:        { label: 'Investigator',        cls: 'adm-badge--investigator'},
  DECISION_AUTHORITY:  { label: 'Decision Authority',  cls: 'adm-badge--decision'    },
  SYSTEM_ADMINISTRATOR:{ label: 'System Administrator',cls: 'adm-badge--sysadmin'    },
  AUDITOR:             { label: 'Auditor',             cls: 'adm-badge--auditor'     },
  // Legacy
  OFFICER:        { label: 'Officer',        cls: 'adm-badge--officer' },
  SENIOR_OFFICER: { label: 'Senior Officer', cls: 'adm-badge--senior'  },
  ADMIN:          { label: 'Admin',          cls: 'adm-badge--admin'   },
}

export function StatusBadge({ status, showIcon = false }) {
  const cfg = STATUS_MAP[status] || { label: status || '—', cls: 'adm-badge--closed', icon: '❓' }
  return (
    <span className={`adm-badge ${cfg.cls}`}>
      {showIcon && <span aria-hidden="true">{cfg.icon} </span>}
      {cfg.label}
    </span>
  )
}

export function RoleBadge({ role }) {
  const cfg = ROLE_MAP[role] || { label: role || '—', cls: '' }
  return <span className={`adm-badge ${cfg.cls}`}>{cfg.label}</span>
}

export function statusLabel(s) {
  return STATUS_MAP[s]?.label ?? s
}

export function roleLabel(r) {
  return ROLE_MAP[r]?.label ?? (r || '').replace(/_/g, ' ')
}
