import React from 'react'
import { Link } from 'react-router-dom'
import { useReporter } from '../ReporterContext'
import { useReportStatuses } from '../hooks/useReportStatuses'
import StatusBadge from '../components/StatusBadge'

function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function ReporterNotificationsPage() {
  const { storedReports }              = useReporter()
  const { statuses, loading, refresh } = useReportStatuses(storedReports)

  // Build a notifications list from live statuses
  const notifications = []

  storedReports.forEach((r) => {
    const live = statuses[r.caseReference]
    if (!live || live._error) return

    // Submission confirmation
    notifications.push({
      type: 'confirmation',
      icon: '📥',
      title: 'Report Received',
      body:  `Your report ${r.caseReference} was successfully submitted.`,
      date:  live.submittedAt,
      caseRef: r.caseReference,
    })

    // Latest status update
    if (live.updates && live.updates.length > 0) {
      const latest = live.updates[live.updates.length - 1]
      notifications.push({
        type: 'update',
        icon: '🔔',
        title: `Status Updated: ${latest.displayName || latest.status}`,
        body:  latest.message || `Your report ${r.caseReference} has been moved to ${latest.displayName || latest.status}.`,
        date:  latest.changedAt,
        caseRef: r.caseReference,
      })
    }

    // Officer message
    if (live.additionalInfo) {
      notifications.push({
        type: 'message',
        icon: '💬',
        title: 'Message from Officer',
        body:  live.additionalInfo,
        date:  live.lastUpdated,
        caseRef: r.caseReference,
      })
    }
  })

  // Sort by date, newest first
  notifications.sort((a, b) => new Date(b.date) - new Date(a.date))

  const typeStyles = {
    confirmation: 'rd-notification--blue',
    update:       'rd-notification--amber',
    message:      'rd-notification--green',
  }

  return (
    <div className="rd-page">
      <div className="rd-page__header">
        <h2>Notifications</h2>
        <p>Updates and messages related to your submitted reports.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="rd-btn rd-btn--ghost rd-btn--sm" onClick={refresh} disabled={loading}>
          {loading ? '⏳ Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      {storedReports.length === 0 ? (
        <div className="rd-empty">
          <div className="rd-empty__icon">🔔</div>
          <h4>No notifications yet</h4>
          <p>Submit a report to start receiving updates here.</p>
          <Link to="/reporter/submit" className="rd-btn rd-btn--primary" style={{ marginTop: 16 }}>
            Submit a Report
          </Link>
        </div>
      ) : loading && notifications.length === 0 ? (
        <div className="rd-spinner-wrap"><div className="rd-spinner" /></div>
      ) : notifications.length === 0 ? (
        <div className="rd-empty">
          <div className="rd-empty__icon">🔔</div>
          <h4>No notifications available</h4>
          <p>Status updates for your reports will appear here.</p>
        </div>
      ) : (
        <div className="rd-notifications">
          {notifications.map((n, i) => (
            <div key={i} className={`rd-notification ${typeStyles[n.type] || ''}`}>
              <div className="rd-notification__icon" aria-hidden="true">{n.icon}</div>
              <div className="rd-notification__body">
                <div className="rd-notification__head">
                  <strong>{n.title}</strong>
                  <span className="rd-muted rd-notification__date">{fmt(n.date)}</span>
                </div>
                <p>{n.body}</p>
                <Link to={`/reporter/my-reports/${n.caseRef}`} className="rd-notification__link">
                  View report {n.caseRef} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rd-alert rd-alert--info" style={{ marginTop: 24 }}>
        <span>ℹ️</span>
        <div>
          Notifications are generated from your locally tracked reports. To see
          notifications for a report, it must first be saved to My Reports on this device.
        </div>
      </div>
    </div>
  )
}
