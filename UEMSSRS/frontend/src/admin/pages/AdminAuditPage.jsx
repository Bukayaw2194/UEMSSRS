import React, { useEffect, useState, useCallback } from 'react'
import { getAuditLog } from '../adminApi'
import PageHeader from '../components/PageHeader'
import Spinner    from '../components/Spinner'
import Alert      from '../components/Alert'
import EmptyState from '../components/EmptyState'

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

const COMMON_ACTIONS = [
  '', 'LOGIN', 'LOGIN_FAILED', 'SUBMIT_REPORT', 'VIEW_REPORT',
  'UPDATE_STATUS', 'ASSIGN_CASE', 'ADD_NOTE', 'DOWNLOAD_EVIDENCE',
  'UPDATE_PROFILE', 'CHANGE_PASSWORD', 'FOLLOW_UP',
  'ADMIN_CREATE_USER', 'ADMIN_UPDATE_USER',
]

export default function AdminAuditPage() {
  const [logs, setLogs]         = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [page, setPage]         = useState(0)

  const [filterActor,  setFilterActor]  = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [filterTarget, setFilterTarget] = useState('')

  const fetchLogs = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, size: 50 }
    if (filterActor.trim())  params.actorId  = filterActor.trim()
    if (filterAction.trim()) params.action   = filterAction.trim()
    if (filterTarget.trim()) params.targetId = filterTarget.trim()

    getAuditLog(params)
      .then((r) => {
        setLogs(r.data.content || [])
        setTotalPages(r.data.totalPages || 0)
        setTotalElements(r.data.totalElements || 0)
      })
      .catch(() => setError('Failed to load audit logs.'))
      .finally(() => setLoading(false))
  }, [page, filterActor, filterAction, filterTarget])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const handleFilter = (e) => {
    e.preventDefault()
    setPage(0)
    fetchLogs()
  }

  const clearFilters = () => {
    setFilterActor('')
    setFilterAction('')
    setFilterTarget('')
    setPage(0)
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="📜"
        title="Audit Logs"
        subtitle={
          loading
            ? 'Loading…'
            : `${totalElements.toLocaleString()} audit record${totalElements !== 1 ? 's' : ''} — read-only`
        }
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { setPage(0); fetchLogs() }}>
            ↻ Refresh
          </button>
        }
      />

      <div className="adm-alert adm-alert--info" style={{ marginBottom: 20 }}>
        <span>🛡️</span>
        <div>
          Audit records are immutable. They cannot be edited or deleted through this interface.
          All system actions are recorded with actor identity, timestamp, and IP address.
        </div>
      </div>

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {/* Filter */}
      <form className="adm-filter-bar" onSubmit={handleFilter}>
        <input
          className="adm-input adm-input--sm"
          placeholder="Filter by actor (username)…"
          value={filterActor}
          onChange={(e) => setFilterActor(e.target.value)}
          style={{ minWidth: 200 }}
        />
        <select
          className="adm-input adm-input--sm"
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          style={{ minWidth: 180 }}
        >
          <option value="">All Actions</option>
          {COMMON_ACTIONS.filter(Boolean).map((a) => (
            <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <input
          className="adm-input adm-input--sm"
          placeholder="Filter by case reference…"
          value={filterTarget}
          onChange={(e) => setFilterTarget(e.target.value)}
          style={{ minWidth: 180 }}
        />
        <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm">
          Search
        </button>
        {(filterActor || filterAction || filterTarget) && (
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={clearFilters}>
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <Spinner />
      ) : logs.length === 0 ? (
        <EmptyState
          icon="📜"
          title="No audit records found"
          message="No audit records match the current filters."
          action={
            (filterActor || filterAction || filterTarget) && (
              <button className="adm-btn adm-btn--ghost" onClick={clearFilters}>Clear Filters</button>
            )
          }
        />
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Actor</th>
                  <th>Actor Type</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Target ID</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span style={{ fontSize: 11, color: 'var(--adm-text-muted)', fontFamily: 'monospace' }}>
                        {log.id}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{log.actorId || '—'}</span>
                    </td>
                    <td>
                      <span style={{
                        fontSize: 11,
                        background: log.actorType === 'REPORTER' ? '#fef3c7' : 'var(--adm-navy-light)',
                        color: log.actorType === 'REPORTER' ? '#92400e' : 'var(--adm-navy)',
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontWeight: 600,
                      }}>
                        {log.actorType || '—'}
                      </span>
                    </td>
                    <td>
                      <span className="adm-audit-action">{log.action}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>
                        {log.targetType || '—'}
                      </span>
                    </td>
                    <td>
                      {log.targetId ? (
                        <span className="adm-case-ref" style={{ fontSize: 11 }}>{log.targetId}</span>
                      ) : (
                        <span className="adm-muted">—</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--adm-text-muted)' }}>
                        {log.ipAddress || '—'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(log.occurredAt)}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: 12, color: 'var(--adm-text-muted)', fontStyle: log.detail ? 'normal' : 'italic' }}>
                        {log.detail || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="adm-pagination">
              <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
              <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>‹</button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const p = page <= 3 ? i : page - 3 + i
                if (p >= totalPages) return null
                return (
                  <button key={p} onClick={() => setPage(p)} className={p === page ? 'active' : ''}>
                    {p + 1}
                  </button>
                )
              })}
              <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>›</button>
              <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
