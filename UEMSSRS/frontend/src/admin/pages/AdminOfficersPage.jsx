import React, { useEffect, useState } from 'react'
import { listAdminOfficers } from '../adminApi'
import { RoleBadge } from '../components/StatusBadge'
import PageHeader from '../components/PageHeader'
import Spinner    from '../components/Spinner'
import Alert      from '../components/Alert'
import EmptyState from '../components/EmptyState'
import { Link }   from 'react-router-dom'

const ALL_ROLES = [
  'INTAKE_OFFICER','CASE_MANAGER','INVESTIGATOR',
  'DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','AUDITOR','REPORTER',
  'OFFICER','SENIOR_OFFICER','ADMIN',
]

const ROLE_COLORS = {
  REPORTER:            '#374151',
  INTAKE_OFFICER:      '#1e40af',
  CASE_MANAGER:        '#6b21a8',
  INVESTIGATOR:        '#c2410c',
  DECISION_AUTHORITY:  '#92400e',
  SYSTEM_ADMINISTRATOR:'#082B50',
  AUDITOR:             '#16a34a',
  OFFICER:             '#1e40af',
  SENIOR_OFFICER:      '#6b21a8',
  ADMIN:               '#082B50',
}

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AdminOfficersPage() {
  const [officers,    setOfficers]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState('')
  const [search,      setSearch]      = useState('')
  const [roleFilter,  setRoleFilter]  = useState('')

  useEffect(() => {
    setLoading(true)
    listAdminOfficers()
      .then((r) => setOfficers(r.data))
      .catch(() => setError('Failed to load officers.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = officers.filter((o) => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      (o.fullName || '').toLowerCase().includes(q) ||
      (o.username || '').toLowerCase().includes(q)
    const matchRole = !roleFilter || o.role === roleFilter
    return matchSearch && matchRole
  })

  // Count by role
  const roleCounts = ALL_ROLES.reduce((acc, r) => {
    acc[r] = officers.filter((o) => o.role === r).length
    return acc
  }, {})

  return (
    <div className="adm-page">
      <PageHeader
        icon="👥"
        title="Officers & Role Management"
        subtitle={`${officers.length} active officer${officers.length !== 1 ? 's' : ''} in the system`}
        action={
          <Link to="/admin/users" className="adm-btn adm-btn--accent">
            Manage Users →
          </Link>
        }
      />

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {/* Role summary cards */}
      <div className="adm-stats-grid" style={{ marginBottom: 24 }}>
        {ALL_ROLES.filter((r) => roleCounts[r] > 0).map((r) => (
          <div
            key={r}
            className="adm-stat-card"
            style={{
              borderTopColor: ROLE_COLORS[r] || 'var(--adm-navy)',
              cursor: 'pointer',
              opacity: roleFilter && roleFilter !== r ? .55 : 1,
            }}
            onClick={() => setRoleFilter(roleFilter === r ? '' : r)}
            title={`Filter by ${r.replace(/_/g, ' ')}`}
          >
            <div className="adm-stat-card__top">
              <span className="adm-stat-card__icon">👤</span>
              <span className="adm-stat-card__value" style={{ color: ROLE_COLORS[r] }}>
                {roleCounts[r]}
              </span>
            </div>
            <div className="adm-stat-card__label" style={{ fontSize: 10 }}>
              {r.replace(/_/g, ' ')}
            </div>
          </div>
        ))}
      </div>

      {/* Search & filter */}
      <div className="adm-filter-bar">
        <input
          className="adm-input adm-input--sm"
          placeholder="Search by name or username…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 220 }}
        />
        <select
          className="adm-input adm-input--sm"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          {ALL_ROLES.filter((r) => roleCounts[r] > 0).map((r) => (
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
          {filtered.length} of {officers.length} officers
        </span>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No officers found"
          message="No officers match the current search."
          action={
            (search || roleFilter) && (
              <button
                className="adm-btn adm-btn--ghost"
                onClick={() => { setSearch(''); setRoleFilter('') }}
              >
                Clear Filters
              </button>
            )
          }
        />
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Officer</th>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td>
                    <div className="adm-officer-cell">
                      <div
                        className="adm-officer-avatar"
                        style={{ background: ROLE_COLORS[o.role] || 'var(--adm-navy)' }}
                      >
                        {(o.fullName || o.username || '?')[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500 }}>{o.fullName}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: 12.5, color: 'var(--adm-text-muted)' }}>
                      {o.username}
                    </span>
                  </td>
                  <td><RoleBadge role={o.role} /></td>
                  <td>
                    <span className="adm-badge adm-badge--active">● Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="adm-alert adm-alert--info" style={{ marginTop: 24 }}>
        <span>ℹ️</span>
        <div>
          To create new users, deactivate accounts, or reassign roles, go to{' '}
          <Link to="/admin/users" style={{ fontWeight: 600, color: 'var(--adm-navy)' }}>
            User Management
          </Link>.
          Passwords are BCrypt-hashed and cannot be read from this interface.
        </div>
      </div>
    </div>
  )
}
