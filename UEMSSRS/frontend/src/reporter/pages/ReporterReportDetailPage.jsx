import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { fetchReportStatus } from '../reporterApi'
import { useReporter } from '../ReporterContext'
import StatusBadge, { statusIcon } from '../components/StatusBadge'

function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const STATUS_ORDER = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED']
const STATUS_LABEL = {
  SUBMITTED:    'Submitted',
  UNDER_REVIEW: 'Under Review',
  ASSIGNED:     'Accepted',
  INVESTIGATING:'Investigating',
  RESOLVED:     'Resolved',
  CLOSED:       'Closed',
}

export default function ReporterReportDetailPage() {
  const { caseRef }             = useParams()
  const navigate                = useNavigate()
  const { storedReports }       = useReporter()
  const stored                  = storedReports.find((r) => r.caseReference === caseRef)

  const [report, setReport]     = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    if (!stored) { setLoading(false); return }
    setLoading(true)
    fetchReportStatus(stored.caseReference, stored.accessCode)
      .then((r) => { setReport(r.data); setLoading(false) })
      .catch((e) => {
        setError(e?.response?.status === 404
          ? 'Report not found. The reference or access code may be incorrect.'
          : 'Failed to load report. Please try again.')
        setLoading(false)
      })
  }, [caseRef, stored])

  if (!stored) {
    return (
      <div className="rd-page">
        <div className="rd-empty">
          <div className="rd-empty__icon">❓</div>
          <h4>Report not found on this device</h4>
          <p>Use Track Report if you have the case reference and access code.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16 }}>
            <Link to="/reporter/my-reports" className="rd-btn rd-btn--secondary">My Reports</Link>
            <Link to="/reporter/track" className="rd-btn rd-btn--primary">Track Report</Link>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="rd-page">
        <div className="rd-spinner-wrap"><div className="rd-spinner" /></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rd-page">
        <div className="rd-alert rd-alert--danger"><span>⚠️</span><div>{error}</div></div>
        <Link to="/reporter/my-reports" className="rd-back-link">← My Reports</Link>
      </div>
    )
  }

  const currentIdx   = STATUS_ORDER.indexOf(report.status)
  const isClosed     = report.status === 'CLOSED'

  return (
    <div className="rd-page">
      <Link to="/reporter/my-reports" className="rd-back-link">← My Reports</Link>

      <div className="rd-detail-header">
        <div>
          <h2>{report.caseReference}</h2>
          <span className="rd-muted">{report.categoryLabel}</span>
        </div>
        <StatusBadge status={report.status} showIcon />
      </div>

      {/* Status timeline */}
      <div className="rd-section-card">
        <h3 className="rd-section-card__title">📊 Case Progress</h3>
        <div className="rd-timeline">
          {STATUS_ORDER.map((s, i) => {
            const done    = isClosed || i < currentIdx
            const current = !isClosed && i === currentIdx
            return (
              <div key={s} className={`rd-timeline__step ${done ? 'rd-timeline__step--done' : ''} ${current ? 'rd-timeline__step--current' : ''}`}>
                <div className="rd-timeline__dot" aria-hidden="true">
                  {done ? '✔' : current ? statusIcon(s) : '○'}
                </div>
                <div className="rd-timeline__label">{STATUS_LABEL[s]}</div>
              </div>
            )
          })}
          {isClosed && (
            <div className="rd-timeline__step rd-timeline__step--done">
              <div className="rd-timeline__dot">🔒</div>
              <div className="rd-timeline__label">Closed</div>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="rd-section-card">
        <h3 className="rd-section-card__title">📋 Report Summary</h3>
        <div className="rd-detail-grid">
          <div className="rd-detail-field">
            <label>Case Reference</label>
            <p className="rd-case-ref">{report.caseReference}</p>
          </div>
          <div className="rd-detail-field">
            <label>Category</label>
            <p>{report.categoryLabel}</p>
          </div>
          <div className="rd-detail-field">
            <label>Submitted</label>
            <p>{fmt(report.submittedAt)}</p>
          </div>
          <div className="rd-detail-field">
            <label>Last Updated</label>
            <p>{fmt(report.lastUpdated)}</p>
          </div>
          <div className="rd-detail-field">
            <label>Attachments</label>
            <p>{report.hasAttachments ? 'Yes' : 'None'}</p>
          </div>
          <div className="rd-detail-field">
            <label>Current Status</label>
            <p><StatusBadge status={report.status} showIcon /></p>
          </div>
        </div>
        {report.additionalInfo && (
          <div className="rd-additional-info">
            <strong>Message from Officer:</strong>
            <p>{report.additionalInfo}</p>
          </div>
        )}
      </div>

      {/* Status history */}
      {report.updates && report.updates.length > 0 && (
        <div className="rd-section-card">
          <h3 className="rd-section-card__title">🕒 Status History</h3>
          <div className="rd-history">
            {report.updates.map((u, i) => (
              <div key={i} className="rd-history__item">
                <div className="rd-history__marker" />
                <div className="rd-history__body">
                  <div className="rd-history__head">
                    <StatusBadge status={u.status} showIcon />
                    <span className="rd-muted rd-history__date">{fmt(u.changedAt)}</span>
                  </div>
                  {u.message && <p className="rd-history__msg">{u.message}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rd-alert rd-alert--info" style={{ marginTop: 8 }}>
        <span>ℹ️</span>
        <div>
          If you need to provide additional information about this case, use
          the <Link to="/reporter/track">Track Report</Link> page and include a message
          when you check the status.
        </div>
      </div>
    </div>
  )
}
