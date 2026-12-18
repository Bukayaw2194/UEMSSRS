import React, { useState } from 'react'
import { Link } from 'react-router-dom'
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

export default function ReporterTrackPage() {
  const { storedReports, addReport } = useReporter()
  const [caseRef, setCaseRef] = useState('')
  const [code, setCode]       = useState('')
  const [message, setMessage] = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [saved, setSaved]     = useState(false)

  async function handleTrack(e) {
    e.preventDefault()
    setError('')
    setResult(null)
    setSaved(false)
    if (!caseRef.trim() || !code.trim()) {
      setError('Case reference and access code are both required.')
      return
    }
    setLoading(true)
    try {
      const body = { caseReference: caseRef.trim(), accessCode: code.trim() }
      if (message.trim()) body.additionalMessage = message.trim()
      const res = await fetchReportStatus(body.caseReference, body.accessCode)
      setResult(res.data)
    } catch (err) {
      const status = err?.response?.status
      if (status === 404 || status === 403)
        setError('No report found. Please check your case reference and access code.')
      else
        setError('Unable to retrieve report status. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleSave() {
    if (!result) return
    addReport(result.caseReference, code.trim(), result.categoryLabel)
    setSaved(true)
  }

  const alreadySaved = storedReports.some((r) => r.caseReference === result?.caseReference)
  const isClosed     = result?.status === 'CLOSED'
  const currentIdx   = result ? STATUS_ORDER.indexOf(result.status) : -1

  return (
    <div className="rd-page">
      <div className="rd-page__header">
        <h2>Track a Report</h2>
        <p>Enter your case reference and access code to check your report status.</p>
      </div>

      <div className="rd-form-card" style={{ maxWidth: 560 }}>
        <form onSubmit={handleTrack} noValidate>
          {error && (
            <div className="rd-alert rd-alert--danger" role="alert">
              <span>⚠️</span><div>{error}</div>
            </div>
          )}
          <div className="rd-form-group">
            <label htmlFor="t-ref">Case Reference <span className="rd-required">*</span></label>
            <input id="t-ref" className="rd-input"
              value={caseRef} onChange={(e) => setCaseRef(e.target.value.toUpperCase())}
              placeholder="BHR-YYYY-XXXXX" spellCheck={false} autoComplete="off" />
          </div>
          <div className="rd-form-group">
            <label htmlFor="t-code">Access Code <span className="rd-required">*</span></label>
            <input id="t-code" type="password" className="rd-input"
              value={code} onChange={(e) => setCode(e.target.value)}
              placeholder="Your access code from the confirmation" autoComplete="off" />
          </div>
          <div className="rd-form-group">
            <label htmlFor="t-msg">Additional Message <span className="rd-optional">(optional)</span></label>
            <textarea id="t-msg" className="rd-input rd-textarea"
              value={message} onChange={(e) => setMessage(e.target.value)}
              rows={3} maxLength={5000}
              placeholder="Include any additional information for the reviewing officer" />
            <div className="rd-char-count">{message.length} / 5000</div>
          </div>
          <button type="submit" className="rd-btn rd-btn--primary rd-btn--lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? '⏳ Searching…' : '🔍 Track Report'}
          </button>
        </form>
      </div>

      {result && (
        <div style={{ marginTop: 24 }}>
          <div className="rd-detail-header">
            <div>
              <h3>{result.caseReference}</h3>
              <span className="rd-muted">{result.categoryLabel}</span>
            </div>
            <StatusBadge status={result.status} showIcon />
          </div>

          {/* Timeline */}
          <div className="rd-section-card">
            <h4 className="rd-section-card__title">📊 Case Progress</h4>
            <div className="rd-timeline">
              {STATUS_ORDER.map((s, i) => {
                const done    = isClosed || i < currentIdx
                const current = !isClosed && i === currentIdx
                return (
                  <div key={s} className={`rd-timeline__step ${done ? 'rd-timeline__step--done' : ''} ${current ? 'rd-timeline__step--current' : ''}`}>
                    <div className="rd-timeline__dot">{done ? '✔' : current ? statusIcon(s) : '○'}</div>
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

          {/* Details */}
          <div className="rd-section-card">
            <h4 className="rd-section-card__title">📋 Summary</h4>
            <div className="rd-detail-grid">
              <div className="rd-detail-field">
                <label>Submitted</label>
                <p>{fmt(result.submittedAt)}</p>
              </div>
              <div className="rd-detail-field">
                <label>Last Updated</label>
                <p>{fmt(result.lastUpdated)}</p>
              </div>
              <div className="rd-detail-field">
                <label>Attachments</label>
                <p>{result.hasAttachments ? 'Yes' : 'None'}</p>
              </div>
            </div>
            {result.additionalInfo && (
              <div className="rd-additional-info">
                <strong>Message from Officer:</strong>
                <p>{result.additionalInfo}</p>
              </div>
            )}
          </div>

          {/* History */}
          {result.updates && result.updates.length > 0 && (
            <div className="rd-section-card">
              <h4 className="rd-section-card__title">🕒 Status History</h4>
              <div className="rd-history">
                {result.updates.map((u, i) => (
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

          {!alreadySaved && (
            <div style={{ marginTop: 16 }}>
              {saved ? (
                <div className="rd-alert rd-alert--success">
                  <span>✅</span>
                  <div>Report saved to My Reports on this device.</div>
                </div>
              ) : (
                <button className="rd-btn rd-btn--secondary" onClick={handleSave}>
                  📁 Save to My Reports
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
