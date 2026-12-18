import React from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { RoleBadge } from '../components/StatusBadge'

const ROLES = [
  {
    role: 'REPORTER',
    icon: '📝',
    color: '#374151',
    description: 'Members of the university community who submit reports.',
    permissions: [
      'Submit reports anonymously or identified',
      'Track their own report status',
      'Upload evidence attachments',
    ],
    access: 'Public reporting interface',
  },
  {
    role: 'INTAKE_OFFICER',
    icon: '📥',
    color: '#1e40af',
    description: 'Officers responsible for receiving and verifying incoming reports.',
    permissions: [
      'View and review all submitted reports',
      'Update report status (SUBMITTED → UNDER_REVIEW)',
      'Request additional information',
      'Add case notes',
      'View evidence attachments',
    ],
    access: 'Report Management section',
  },
  {
    role: 'CASE_MANAGER',
    icon: '📁',
    color: '#6b21a8',
    description: 'Officers who manage the full case lifecycle and assignments.',
    permissions: [
      'All Intake Officer permissions',
      'Assign cases to investigators',
      'Reassign cases',
      'Monitor case progress',
      'Manage case status transitions',
      'View investigation activities',
    ],
    access: 'Report & Case Management sections',
  },
  {
    role: 'INVESTIGATOR',
    icon: '🔎',
    color: '#c2410c',
    description: 'Officers who conduct investigations on assigned cases.',
    permissions: [
      'View assigned cases only',
      'Record investigation activities',
      'Add investigation notes',
      'Review and download case evidence',
      'Update investigation status',
    ],
    access: 'Investigations & Evidence sections',
  },
  {
    role: 'DECISION_AUTHORITY',
    icon: '⚖️',
    color: '#92400e',
    description: 'Senior officers with authority to record official decisions.',
    permissions: [
      'View cases awaiting decisions',
      'Review investigation findings',
      'Record official decisions',
      'Enter decision explanations',
      'Record resolution outcomes',
      'Close cases',
    ],
    access: 'Decisions & Resolutions section',
  },
  {
    role: 'SYSTEM_ADMINISTRATOR',
    icon: '⚙️',
    color: '#082B50',
    description: 'Full system administrators with unrestricted access.',
    permissions: [
      'All permissions across all roles',
      'Create and manage user accounts',
      'Assign and change user roles',
      'Activate/deactivate accounts',
      'View all audit logs',
      'System configuration access',
    ],
    access: 'All sections including System Management',
  },
  {
    role: 'AUDITOR',
    icon: '📜',
    color: '#16a34a',
    description: 'Officers with read-only access to audit and compliance records.',
    permissions: [
      'View all audit logs',
      'Filter and search audit records',
      'View report and case activity',
      'No ability to modify any records',
    ],
    access: 'Audit Logs section (read-only)',
  },
]

export default function AdminRolesPage() {
  return (
    <div className="adm-page">
      <PageHeader
        icon="🛡️"
        title="Role Management"
        subtitle="System roles, permissions, and access levels"
        action={
          <Link to="/admin/users" className="adm-btn adm-btn--primary">
            Manage Users →
          </Link>
        }
      />

      <div className="adm-alert adm-alert--info" style={{ marginBottom: 28 }}>
        <span>ℹ️</span>
        <div>
          Roles are enforced at the backend API level. Hiding menu items is a convenience only —
          all sensitive operations require the appropriate role on the server side.
          Assign roles carefully, particularly <strong>System Administrator</strong>.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {ROLES.map(({ role, icon, color, description, permissions, access }) => (
          <div
            key={role}
            className="adm-card adm-card--section"
            style={{ borderLeft: `4px solid ${color}` }}
          >
            <div className="adm-card__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{
                  fontSize: 24,
                  width: 44,
                  height: 44,
                  background: color + '15',
                  borderRadius: 'var(--adm-radius)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {icon}
                </span>
                <div>
                  <RoleBadge role={role} />
                  <p style={{ fontSize: 13, color: 'var(--adm-text-muted)', margin: '4px 0 0', lineHeight: 1.5 }}>
                    {description}
                  </p>
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>Access level</span>
                <div style={{ fontSize: 12, fontWeight: 600, color, marginTop: 2 }}>{access}</div>
              </div>
            </div>
            <div style={{ padding: '14px 20px 16px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 10 }}>
                Permissions
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '6px 24px' }}>
                {permissions.map((p) => (
                  <div key={p} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13.5 }}>
                    <span style={{ color, flexShrink: 0, marginTop: 2 }}>✓</span>
                    <span>{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="adm-alert adm-alert--warning" style={{ marginTop: 24 }}>
        <span>⚠️</span>
        <div>
          Role changes take effect immediately on next login. Notify users when their role is changed.
          Deactivated accounts cannot log in regardless of role.
        </div>
      </div>
    </div>
  )
}
