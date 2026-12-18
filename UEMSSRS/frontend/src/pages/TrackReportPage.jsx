import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { followUp } from '../api'
import StatusBadge from '../components/StatusBadge'

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString()
}

export default function TrackReportPage() {
  const [caseRef, setCaseRef] = useState('')
  const [accessCode, setAccessCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setReport(null)
    if (!caseRef.trim() || !accessCode.trim()) {
      setError('Both case reference and access code are required.')
      return
    }
    setLoading(true)
    try {
      const res = await followUp({ caseReference: caseRef.trim().toUpperCase(), accessCode: accessCode.trim() })
      setReport(res.data)
    } catch (err) {
      const status = err?.response?.status
      if (status === 404 || status === 403) {
        setError('No report found for these credentials. Check your case reference and access code.')
      } else {
        setError('An error occurred. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="form-card">
        <Link to="/" className="back-link">← Home</Link>
        <h2>🔍 Track Your Report</h2>
        <p className="subtitle">
          Enter your case reference number and access code to view your report's current status.
        </p>

        {error && (
          <div className="alert alert-danger">
            <span className="alert-icon">⚠️</span>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="caseRef">Case Reference <span className="required">*</span></label>
            <input
              id="caseRef"
              className="form-control"
              value={caseRef}
              onChange={(e) => setCaseRef(e.target.value.toUpperCase())}
              placeholder="e.g. BHR-2026-A3X9K"
              autoComplete="off"
              spellCheck="false"
            />
          </div>
          <div className="form-group">
            <label htmlFor="accessCode">Access Code <span className="required">*</span></label>
            <input
              id="accessCode"
              className="form-control"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              placeholder="Access code from your submission confirmation"
              autoComplete="off"
              spellCheck="false"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? '⏳ Looking up…' : '🔍 Check Status'}
          </button>
        </form>

        {report && (
          <div style={{ marginTop: 32 }}>
            <hr className="divider" />
            <h3 style={{ marginBottom: 16, fontSize: '1.1rem', fontWeight: 700 }}>Report Status</h3>

            <div className="detail-grid" style={{ marginBottom: 20 }}>
              <div className="detail-field">
                <label>Case Reference</label>
                <p><strong>{report.caseReference}</strong></p>
              </div>
              <div className="detail-field">
                <label>Category</label>
                <p>{report.categoryLabel}</p>
              </div>
              <div className="detail-field">
                <label>Current Status</label>
                <p><StatusBadge status={report.status} /></p>
              </div>
              <div className="detail-field">
                <label>Submitted</label>
                <p>{fmt(report.submittedAt)}</p>
              </div>
              <div className="detail-field">
                <label>Last Updated</label>
                <p>{fmt(report.lastUpdated)}</p>
              </div>
              {report.hasAttachments && (
                <div className="detail-field">
                  <label>Evidence</label>
                  <p>📎 Attachments included</p>
                </div>
              )}
            </div>

            {report.additionalInfo && (
              <div className="alert alert-info">
                <span className="alert-icon">💬</span>
                <div><strong>Message from the team:</strong> {report.additionalInfo}</div>
              </div>
            )}

            {report.updates && report.updates.length > 0 && (
              <div className="detail-section">
                <h3>📋 Status History</h3>
                {[...report.updates].reverse().map((u, i) => (
                  <div key={i} className="note-item">
                    <div className="note-meta">
                      {fmt(u.changedAt)} · <StatusBadge status={u.status} />
                    </div>
                    {u.message && <p style={{ fontSize: 14 }}>{u.message}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
