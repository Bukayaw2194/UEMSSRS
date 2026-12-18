import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useReporter } from '../ReporterContext'
import { useReportStatuses } from '../hooks/useReportStatuses'
import StatusBadge from '../components/StatusBadge'

function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export default function ReporterMyReportsPage() {
  const { storedReports, removeReport } = useReporter()
  const { statuses, loading, refresh }  = useReportStatuses(storedReports)
  const [filter, setFilter]             = useState('ALL')
  const [confirmRemove, setConfirmRemove] = useState(null)

  const statusOptions = ['ALL','SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED','CLOSED']

  const filtered = storedReports.filter((r) => {
    if (filter === 'ALL') return true
    const live = statuses[r.caseReference]
    return live && !live._error && live.status === filter
  })

  function handleForget(caseReference) {
    removeReport(caseReference)
    setConfirmRemove(null)
  }

  return (
    <div className="rd-page">
      <div className="rd-page__header">
        <h2>My Reports</h2>
        <p>All reports you have submitted from this device.</p>
      </div>

      <div className="rd-section">
        <div className="rd-section__header">
          <div className="rd-filter-bar">
            <label htmlFor="status-filter" className="rd-muted" style={{ fontSize: 13 }}>Filter by status:</label>
            <select id="status-filter" className="rd-input rd-input--sm"
              value={filter} onChange={(e) => setFilter(e.target.value)}>
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s === 'ALL' ? 'All Statuses' : s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
          <button className="rd-btn rd-btn--ghost rd-btn--sm" onClick={refresh} disabled={loading}>
            {loading ? '⏳ Refreshing…' : '↻ Refresh Status'}
          </button>
        </div>

        {storedReports.length === 0 ? (
          <div className="rd-empty">
            <div className="rd-empty__icon">📋</div>
            <h4>No reports saved on this device</h4>
            <p>Reports you submit will appear here. If you submitted from another device, use Track Report.</p>
            <Link to="/reporter/submit" className="rd-btn rd-btn--primary" style={{ marginTop: 16 }}>
              Submit a Report
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rd-empty">
            <div className="rd-empty__icon">🔍</div>
            <h4>No reports match this filter</h4>
            <button className="rd-btn rd-btn--ghost" onClick={() => setFilter('ALL')}>Clear Filter</button>
          </div>
        ) : (
          <div className="rd-table-wrap">
            <table className="rd-table">
              <thead>
                <tr>
                  <th>Case Reference</th>
                  <th>Category</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const live = statuses[r.caseReference]
                  return (
                    <tr key={r.caseReference}>
                      <td><span className="rd-case-ref">{r.caseReference}</span></td>
                      <td>{r.categoryLabel || live?.categoryLabel || '—'}</td>
                      <td>{fmt(r.savedAt)}</td>
                      <td>
                        {loading && !live
                          ? <span className="rd-loading-dot">Loading…</span>
                          : live?._error
                          ? <span className="rd-badge rd-badge--unknown">Unavailable</span>
                          : <StatusBadge status={live?.status} showIcon />
                        }
                      </td>
                      <td>{live && !live._error ? fmt(live.lastUpdated) : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link to={`/reporter/my-reports/${r.caseReference}`}
                            className="rd-btn rd-btn--ghost rd-btn--sm">
                            View →
                          </Link>
                          {confirmRemove === r.caseReference ? (
                            <>
                              <button className="rd-btn rd-btn--danger rd-btn--sm"
                                onClick={() => handleForget(r.caseReference)}>
                                Confirm
                              </button>
                              <button className="rd-btn rd-btn--ghost rd-btn--sm"
                                onClick={() => setConfirmRemove(null)}>
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button className="rd-btn rd-btn--ghost rd-btn--sm"
                              title="Remove from this device (does not delete the report)"
                              onClick={() => setConfirmRemove(r.caseReference)}>
                              🗑
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rd-alert rd-alert--info" style={{ marginTop: 20 }}>
        <span>ℹ️</span>
        <div>
          Reports are stored locally on this device. The 🗑 button removes a report from
          this device only — your report remains on file with the university. To re-add a
          report, use <Link to="/reporter/track">Track Report</Link>.
        </div>
      </div>
    </div>
  )
}
