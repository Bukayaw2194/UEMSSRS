import React, { useEffect, useState } from 'react'
import { listAdminUsers, updateAdminUser, createAdminUser, extractError } from '../adminApi'
import { useAuth } from '../../AuthContext'
import PageHeader  from '../components/PageHeader'
import { RoleBadge } from '../components/StatusBadge'
import Spinner     from '../components/Spinner'
import Alert       from '../components/Alert'
import EmptyState  from '../components/EmptyState'

const ALL_ROLES = [
  'INTAKE_OFFICER','CASE_MANAGER','INVESTIGATOR',
  'DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','AUDITOR','REPORTER',
]

const ROLE_DESCRIPTIONS = {
  REPORTER:            'Can submit reports and track their own submissions.',
  INTAKE_OFFICER:      'Reviews incoming reports, verifies submissions, manages report status.',
  CASE_MANAGER:        'Manages safeguarding cases, assigns investigators, oversees case progress.',
  INVESTIGATOR:        'Conducts investigations, records findings, reviews evidence.',
  DECISION_AUTHORITY:  'Reviews completed investigations and records official decisions.',
  SYSTEM_ADMINISTRATOR:'Full system access including user management and system monitoring.',
  AUDITOR:             'Read-only access to audit logs and system activity records.',
}

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function EditModal({ officer, onClose, onSaved }) {
  const [fullName, setFullName] = useState(officer.fullName || '')
  const [email,    setEmail]    = useState(officer.email || '')
  const [role,     setRole]     = useState(officer.role || '')
  const [active,   setActive]   = useState(officer.active !== false)
  const [saving,   setSaving]   = useState(false)
  const [err,      setErr]      = useState('')

  const handleSave = async (e) => {
    e.preventDefault()
    setErr('')
    setSaving(true)
    try {
      await updateAdminUser(officer.id, { fullName, email, role, active })
      onSaved()
    } catch (error) {
      setErr(extractError(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__header">
          <h3>Edit User — {officer.username}</h3>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="adm-modal__body">
          {err && <Alert type="danger" onDismiss={() => setErr('')}>{err}</Alert>}
          <form onSubmit={handleSave} className="adm-form">
            <div className="adm-form-group">
              <label>Full Name <span className="adm-required">*</span></label>
              <input className="adm-input" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={255} />
            </div>
            <div className="adm-form-group">
              <label>Email Address <span className="adm-required">*</span></label>
              <input type="email" className="adm-input" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
            </div>
            <div className="adm-form-group">
              <label>Role <span className="adm-required">*</span></label>
              <select className="adm-input" value={role} onChange={(e) => setRole(e.target.value)}>
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                ))}
              </select>
              {role && (
                <p style={{ fontSize: 12, color: 'var(--adm-text-muted)', marginTop: 6, lineHeight: 1.5 }}>
                  {ROLE_DESCRIPTIONS[role]}
                </p>
              )}
            </div>
            <div className="adm-form-group">
              <label className="adm-checkbox-label">
                <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
                <span>Account Active</span>
              </label>
              <p style={{ fontSize: 12, color: 'var(--adm-text-muted)', marginTop: 4 }}>
                Deactivating an account prevents the user from logging in.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
                {saving ? '⏳ Saving…' : '✔ Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function CreateModal({ onClose, onCreated }) {
  const [fullName,  setFullName]  = useState('')
  const [username,  setUsername]  = useState('')
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [role,      setRole]      = useState('INTAKE_OFFICER')
  const [saving,    setSaving]    = useState(false)
  const [err,       setErr]       = useState('')

  const handleSave = async (e) => {
    e.preventDefault()
    setErr('')
    if (password.length < 8) { setErr('Password must be at least 8 characters.'); return }
    setSaving(true)
    try {
      await createAdminUser({ fullName, username, email, password, role })
      onCreated()
    } catch (error) {
      setErr(extractError(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__header">
          <h3>Create New User</h3>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="adm-modal__body">
          {err && <Alert type="danger" onDismiss={() => setErr('')}>{err}</Alert>}
          <form onSubmit={handleSave} className="adm-form">
            <div className="adm-form-row">
              <div className="adm-form-group">
                <label>Full Name <span className="adm-required">*</span></label>
                <input className="adm-input" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={255} required />
              </div>
              <div className="adm-form-group">
                <label>Username <span className="adm-required">*</span></label>
                <input className="adm-input" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={100} required />
              </div>
            </div>
            <div className="adm-form-group">
              <label>Email <span className="adm-required">*</span></label>
              <input type="email" className="adm-input" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} required />
            </div>
            <div className="adm-form-group">
              <label>Temporary Password <span className="adm-required">*</span></label>
              <input type="password" className="adm-input" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required placeholder="Min. 8 characters" />
            </div>
            <div className="adm-form-group">
              <label>Role <span className="adm-required">*</span></label>
              <select className="adm-input" value={role} onChange={(e) => setRole(e.target.value)}>
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                ))}
              </select>
              {role && (
                <p style={{ fontSize: 12, color: 'var(--adm-text-muted)', marginTop: 6, lineHeight: 1.5 }}>
                  {ROLE_DESCRIPTIONS[role]}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
                {saving ? '⏳ Creating…' : '➕ Create User'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users,       setUsers]       = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState('')
  const [search,      setSearch]      = useState('')
  const [roleFilter,  setRoleFilter]  = useState('')
  const [editTarget,  setEditTarget]  = useState(null)
  const [showCreate,  setShowCreate]  = useState(false)
  const [successMsg,  setSuccessMsg]  = useState('')

  const load = () => {
    setLoading(true)
    listAdminUsers()
      .then((r) => setUsers(r.data))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = users.filter((u) => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      (u.fullName || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    const matchRole = !roleFilter || u.role === roleFilter
    return matchSearch && matchRole
  })

  const byRole = ALL_ROLES.reduce((acc, r) => {
    acc[r] = users.filter((u) => u.role === r).length
    return acc
  }, {})

  return (
    <div className="adm-page">
      <PageHeader
        icon="👥"
        title="User Management"
        subtitle={`${users.length} user${users.length !== 1 ? 's' : ''} in the system`}
        action={
          <button
            className="adm-btn adm-btn--accent"
            onClick={() => setShowCreate(true)}
          >
            ➕ New User
          </button>
        }
      />

      {error      && <Alert type="danger"  onDismiss={() => setError('')}>{error}</Alert>}
      {successMsg && <Alert type="success" onDismiss={() => setSuccessMsg('')}>{successMsg}</Alert>}

      {/* Role summary */}
      <div className="adm-stats-grid" style={{ marginBottom: 24 }}>
        {ALL_ROLES.map((r) => (
          <div
            key={r}
            className="adm-stat-card"
            style={{ cursor: 'pointer', borderTopColor: roleFilter === r ? 'var(--adm-yellow)' : undefined }}
            onClick={() => setRoleFilter(roleFilter === r ? '' : r)}
            title={`Filter by ${r.replace(/_/g,' ')}`}
          >
            <div className="adm-stat-card__top">
              <span className="adm-stat-card__icon">👤</span>
              <span className="adm-stat-card__value">{byRole[r] || 0}</span>
            </div>
            <div className="adm-stat-card__label" style={{ fontSize: 10 }}>
              {r.replace(/_/g, ' ')}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="adm-filter-bar">
        <input
          className="adm-input adm-input--sm"
          placeholder="Search name, username, or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 240 }}
        />
        <select
          className="adm-input adm-input--sm"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          {ALL_ROLES.map((r) => (
            <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
          ))}
        </select>
        {(search || roleFilter) && (
          <button
            className="adm-btn adm-btn--ghost adm-btn--sm"
            onClick={() => { setSearch(''); setRoleFilter('') }}
          >
            Clear
          </button>
        )}
        <span className="adm-muted" style={{ fontSize: 12, marginLeft: 'auto' }}>
          {filtered.length} of {users.length} users
        </span>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No users found"
          message="No users match the current search or filter."
        />
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="adm-officer-cell">
                      <div className="adm-officer-avatar">
                        {(u.fullName || u.username || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{u.fullName}</div>
                        {u.id === currentUser?.id && (
                          <div style={{ fontSize: 10, color: 'var(--adm-text-muted)' }}>You</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: 12.5, color: 'var(--adm-text-muted)' }}>
                      {u.username}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: 13 }}>{u.email}</span>
                  </td>
                  <td>
                    <RoleBadge role={u.role} />
                  </td>
                  <td>
                    <span className={`adm-badge ${u.active ? 'adm-badge--active' : 'adm-badge--inactive'}`}>
                      {u.active ? '● Active' : '○ Inactive'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>{fmt(u.createdAt)}</span>
                  </td>
                  <td>
                    <button
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      onClick={() => setEditTarget(u)}
                    >
                      ✏️ Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit modal */}
      {editTarget && (
        <EditModal
          officer={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={() => {
            setEditTarget(null)
            setSuccessMsg('User updated successfully.')
            load()
          }}
        />
      )}

      {/* Create modal */}
      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false)
            setSuccessMsg('User created successfully.')
            load()
          }}
        />
      )}
    </div>
  )
}
