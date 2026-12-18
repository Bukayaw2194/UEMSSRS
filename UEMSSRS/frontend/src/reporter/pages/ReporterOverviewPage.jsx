import React from 'react'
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

function countByStatus(statuses, key) {
  return Object.values(statuses).filter(
    (s) => !s._error && s.status === key
  ).length
}

export default function ReporterOverviewPage() {
  const { storedReports } = useReporter()
  const { statuses, loading, refresh } = useReportStatuses(storedReports)

  const total       = storedReports.length
  const underReview = countByStatus(statuses, 'UNDER_REVIEW') +
                      countByStatus(statuses, 'ASSIGNED')
  const investigating = countByStatus(statuses, 'INVESTIGATING')
  const resolved    = countByStatus(statuses, 'RESOLVED') +
                      countByStatus(statuses, 'CLOSED')

  const recent = storedReports.slice(0, 5)

  return (
    <div className="rd-page">
      {/* Welcome banner */}
      <div className="rd-welcome">
        <div className="rd-welcome__text">
          <h2>Welcome to Your Reporter Dashboard</h2>
          <p>
            Track your submitted reports, submit new ones, and stay informed about the
            progress of your cases — all in one confidential, secure space.
          </p>
        </div>
        <Link to="/reporter/submit" className="rd-btn rd-btn--accent rd-btn--lg">
          + Submit New Report
        </Link>
      </div>

      {/* Stats */}
      <div className="rd-stats-grid">
        <div className="rd-stat-card rd-stat-card--blue">
          <div className="rd-stat-card__icon">📋</div>
          <div className="rd-stat-card__body">
            <div className="rd-stat-card__value">{total}</div>
            <div className="rd-stat-card__label">Total Reports</div>
          </div>
        </div>
        <div className="rd-stat-card rd-stat-card--amber">
          <div className="rd-stat-card__icon">🔍</div>
          <div className="rd-stat-card__body">
            <div className="rd-stat-card__value">{loading ? '…' : underReview}</div>
            <div className="rd-stat-card__label">Under Review</div>
          </div>
        </div>
        <div className="rd-stat-card rd-stat-card--orange">
          <div className="rd-stat-card__icon">🔎</div>
          <div className="rd-stat-card__body">
            <div className="rd-stat-card__value">{loading ? '…' : investigating}</div>
            <div className="rd-stat-card__label">Being Investigated</div>
          </div>
        </div>
        <div className="rd-stat-card rd-stat-card--green">
          <div className="rd-stat-card__icon">✔️</div>
          <div className="rd-stat-card__body">
            <div className="rd-stat-card__value">{loading ? '…' : resolved}</div>
            <div className="rd-stat-card__label">Resolved / Closed</div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="rd-section">
        <div className="rd-section__header">
          <h3>Recent Report Activity</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="rd-btn rd-btn--ghost rd-btn--sm" onClick={refresh} disabled={loading}>
              {loading ? '⏳ Refreshing…' : '↻ Refresh'}
            </button>
            <Link to="/reporter/my-reports" className="rd-btn rd-btn--secondary rd-btn--sm">
              View All →
            </Link>
          </div>
        </div>

        {total === 0 ? (
          <div className="rd-empty">
            <div className="rd-empty__icon">📋</div>
            <h4>No reports yet</h4>
            <p>Submit your first report and it will appear here.</p>
            <Link to="/reporter/submit" className="rd-btn rd-btn--primary" style={{ marginTop: 16 }}>
              Submit a Report
            </Link>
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
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => {
                  const live = statuses[r.caseReference]
                  return (
                    <tr key={r.caseReference}>
                      <td>
                        <span className="rd-case-ref">{r.caseReference}</span>
                      </td>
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
                        <Link
                          to={`/reporter/my-reports/${r.caseReference}`}
                          className="rd-btn rd-btn--ghost rd-btn--sm"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="rd-quick-actions">
        <Link to="/reporter/submit" className="rd-quick-card">
          <span className="rd-quick-card__icon">📋</span>
          <span className="rd-quick-card__label">Submit Report</span>
        </Link>
        <Link to="/reporter/my-reports" className="rd-quick-card">
          <span className="rd-quick-card__icon">📁</span>
          <span className="rd-quick-card__label">My Reports</span>
        </Link>
        <Link to="/reporter/track" className="rd-quick-card">
          <span className="rd-quick-card__icon">🔍</span>
          <span className="rd-quick-card__label">Track a Report</span>
        </Link>
        <Link to="/reporter/privacy" className="rd-quick-card">
          <span className="rd-quick-card__icon">🔒</span>
          <span className="rd-quick-card__label">Privacy Info</span>
        </Link>
      </div>

      {/* Confidentiality notice */}
      <div className="rd-alert rd-alert--info" style={{ marginTop: 24 }}>
        <span>ℹ️</span>
        <div>
          <strong>Your reports are confidential.</strong> Only authorised university
          ethics officers can view your submission details. Anonymous reports cannot
          be traced back to you. All data is handled in accordance with university
          policy and applicable law.
        </div>
      </div>
    </div>
  )
}
