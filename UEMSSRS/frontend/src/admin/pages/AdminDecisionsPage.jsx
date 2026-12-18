import React, { useEffect, useState, useCallback } from 'react'
import { listAdminReports, getAdminReport, updateAdminReport, addAdminNote, extractError } from '../adminApi'
import PageHeader  from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import Spinner     from '../components/Spinner'
import Alert       from '../components/Alert'
import EmptyState  from '../components/EmptyState'
import { Link }    from 'react-router-dom'

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const DECISION_TYPES = [
  { value: 'NO_FURTHER_ACTION',         label: 'No Further Action',           color: '#475569', desc: 'Investigation concluded. No further action required.' },
  { value: 'REFERRED_FOR_FURTHER_REVIEW', label: 'Referred for Further Review', color: '#d97706', desc: 'Case requires additional review or escalation.' },
  { value: 'POLICY_ACTION_REQUIRED',    label: 'Policy Action Required',       color: '#7c3aed', desc: 'Policy violation confirmed. Formal action to follow.' },
  { value: 'RESOLVED',                  label: 'Resolved',                     color: '#16a34a', desc: 'Incident has been resolved satisfactorily.' },
  { value: 'OTHER',                     label: 'Other',                        color: '#374151', desc: 'Other outcome not covered by the standard types.' },
]

// Cases that are ready for a decision
const DECISION_ELIGIBLE = ['INVESTIGATING', 'ASSIGNED', 'UNDER_REVIEW']

export default function AdminDecisionsPage() {
  const [reports,   setReports]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [page,      setPage]      = useState(0)
  const [totalPages,setTotalPages]= useState(0)

  // Decision form
  const [activeReport,    setActiveReport]    = useState(null)
  const [detailLoading,   setDetailLoading]   = useState(false)
  const [decisionType,    setDecisionType]    = useState('')
  const [decisionExplain, setDecisionExplain] = useState('')
  const [finalStatus,     setFinalStatus]     = useState('RESOLVED')
  const [recording,       setRecording]       = useState(false)
  const [decErr,          setDecErr]          = useState('')
  const [decOk,           setDecOk]           = useState('')

  const fetchReports = useCallback(() => {
    setLoading(true)
    setError('')
    listAdminReports({ page, size: 20, status: 'INVESTIGATING' })
      .then((r) => {
        setReports(r.data.content || [])
        setTotalPages(r.data.totalPages || 0)
      })
      .catch(() => setError('Failed to load cases awaiting decisions.'))
      .finally(() => setLoading(false))
  }, [page])

  useEffect(() => { fetchReports() }, [fetchReports])

  const openCase = (rep) => {
    setDecisionType('')
    setDecisionExplain('')
    setFinalStatus('RESOLVED')
    setDecErr('')
    setDecOk('')
    setDetailLoading(true)
    setActiveReport(null)
    getAdminReport(rep.caseReference)
      .then((r) => setActiveReport(r.data))
      .catch(() => setError('Could not load case details.'))
      .finally(() => setDetailLoading(false))
  }

  const handleRecordDecision = async (e) => {
    e.preventDefault()
    if (!decisionType) { setDecErr('Please select a decision type.'); return }
    if (!decisionExplain.trim()) { setDecErr('Decision explanation is required.'); return }
    setDecErr('')
    setRecording(true)
    try {
      // Record decision as a note
      const noteText = [
        `DECISION TYPE: ${DECISION_TYPES.find(d => d.value === decisionType)?.label || decisionType}`,
        '',
        `DECISION EXPLANATION:`,
        decisionExplain.trim(),
      ].join('\n')

      await addAdminNote(activeReport.caseReference, {
        noteText,
        internal: true,
      })

      // Update the case status
      await updateAdminReport(activeReport.caseReference, {
        status: finalStatus,
        comment: `Decision recorded: ${DECISION_TYPES.find(d => d.value === decisionType)?.label}`,
      })

      setDecOk('Decision recorded and case status updated successfully.')
      fetchReports()
      // Reload detail
      const res = await getAdminReport(activeReport.caseReference)
      setActiveReport(res.data)
    } catch (err) {
      setDecErr(extractError(err))
    } finally {
      setRecording(false)
    }
  }

  const selectedDecision = DECISION_TYPES.find((d) => d.value === decisionType)

  return (
    <div className="adm-page">
      <PageHeader
        icon="⚖️"
        title="Decisions & Resolutions"
        subtitle="Record official decisions for completed investigations"
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={fetchReports}>↻ Refresh</button>
        }
      />

      <div className="adm-alert adm-alert--warning" style={{ marginBottom: 20 }}>
        <span>⚠️</span>
        <div>
          Decisions are official and recorded in the audit trail. Ensure the investigation is complete
          before recording a decision. All decisions require a written explanation.
        </div>
      </div>

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      <div style={{ display: 'grid', gridTemplateColumns: activeReport ? '1fr 1.2fr' : '1fr', gap: 20 }}>
        {/* Left: cases awaiting decision */}
        <div>
          {loading ? (
            <Spinner />
          ) : reports.length === 0 ? (
            <EmptyState
              icon="⚖️"
              title="No cases awaiting decision"
              message="Cases in the INVESTIGATING stage will appear here for decision recording."
              action={<Link to="/admin/investigations" className="adm-btn adm-btn--ghost">View Investigations</Link>}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--adm-text-muted)', marginBottom: 4 }}>
                {reports.length} case{reports.length !== 1 ? 's' : ''} awaiting decision
              </div>
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="adm-card"
                  style={{
                    cursor: 'pointer',
                    border: activeReport?.caseReference === r.caseReference
                      ? '2px solid var(--adm-yellow)'
                      : '1px solid var(--adm-border)',
                  }}
                  onClick={() => openCase(r)}
                >
                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span className="adm-case-ref">{r.caseReference}</span>
                    <StatusBadge status={r.status} showIcon />
                    <span style={{ fontSize: 13, color: 'var(--adm-text-muted)', flex: 1 }}>{r.categoryLabel}</span>
                    <span style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>
                      {fmtDate(r.createdAt)}
                    </span>
                  </div>
                  {r.assignedToFullName && (
                    <div style={{ padding: '0 16px 10px', fontSize: 12, color: 'var(--adm-text-muted)' }}>
                      Investigator: <strong>{r.assignedToFullName}</strong>
                    </div>
                  )}
                </div>
              ))}
              {totalPages > 1 && (
                <div className="adm-pagination" style={{ padding: '8px 0' }}>
                  <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
                  <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>‹</button>
                  <span style={{ fontSize: 13, padding: '0 8px' }}>{page + 1} / {totalPages}</span>
                  <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>›</button>
                  <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: decision form */}
        {(activeReport || detailLoading) && (
          <div>
            {detailLoading ? (
              <Spinner />
            ) : activeReport ? (
              <>
                {/* Case summary */}
                <div className="adm-card adm-card--section">
                  <div className="adm-card__header">
                    <div>
                      <span className="adm-case-ref">{activeReport.caseReference}</span>
                      <span style={{ marginLeft: 10 }}><StatusBadge status={activeReport.status} showIcon /></span>
                    </div>
                    <Link to={`/admin/reports/${activeReport.caseReference}`} className="adm-btn adm-btn--ghost adm-btn--sm">
                      Full View →
                    </Link>
                  </div>
                  <div className="adm-detail-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="adm-detail-field">
                      <label>Category</label>
                      <p>{activeReport.categoryLabel}</p>
                    </div>
                    <div className="adm-detail-field">
                      <label>Assigned To</label>
                      <p>{activeReport.assignedToFullName || <span className="adm-muted">Unassigned</span>}</p>
                    </div>
                    <div className="adm-detail-field">
                      <label>Incident Date</label>
                      <p>{fmtDate(activeReport.incidentDate)}</p>
                    </div>
                    <div className="adm-detail-field">
                      <label>Location</label>
                      <p>{activeReport.incidentLocation || '—'}</p>
                    </div>
                  </div>
                </div>

                {/* Decision form */}
                <div className="adm-card adm-card--section">
                  <div className="adm-card__header"><h3>⚖️ Record Decision</h3></div>
                  <div style={{ padding: '16px 20px 20px' }}>
                    {decErr && <Alert type="danger"  onDismiss={() => setDecErr('')}>{decErr}</Alert>}
                    {decOk  && <Alert type="success" onDismiss={() => setDecOk('')}>{decOk}</Alert>}

                    <form onSubmit={handleRecordDecision} className="adm-form">
                      <div className="adm-form-group">
                        <label>Decision Type <span className="adm-required">*</span></label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {DECISION_TYPES.map((d) => (
                            <label
                              key={d.value}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 10,
                                padding: '10px 14px',
                                border: `2px solid ${decisionType === d.value ? d.color : 'var(--adm-border)'}`,
                                borderRadius: 'var(--adm-radius)',
                                cursor: 'pointer',
                                background: decisionType === d.value ? d.color + '10' : 'transparent',
                                transition: 'border-color .15s, background .15s',
                              }}
                            >
                              <input
                                type="radio"
                                name="decisionType"
                                value={d.value}
                                checked={decisionType === d.value}
                                onChange={(e) => setDecisionType(e.target.value)}
                                style={{ marginTop: 2, flexShrink: 0, accentColor: d.color }}
                              />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13, color: d.color }}>{d.label}</div>
                                <div style={{ fontSize: 12, color: 'var(--adm-text-muted)', marginTop: 1 }}>{d.desc}</div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="adm-form-group">
                        <label>Decision Explanation <span className="adm-required">*</span></label>
                        <textarea
                          className="adm-input adm-textarea"
                          value={decisionExplain}
                          onChange={(e) => setDecisionExplain(e.target.value)}
                          rows={5}
                          maxLength={5000}
                          placeholder="Provide a detailed written explanation of the decision and rationale…"
                        />
                        <div className="adm-char-count">{decisionExplain.length} / 5,000</div>
                      </div>

                      <div className="adm-form-group">
                        <label>Final Case Status <span className="adm-required">*</span></label>
                        <select
                          className="adm-input"
                          value={finalStatus}
                          onChange={(e) => setFinalStatus(e.target.value)}
                        >
                          <option value="RESOLVED">Resolved</option>
                          <option value="CLOSED">Closed</option>
                          <option value="INVESTIGATING">Keep as Investigating</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="adm-btn adm-btn--primary adm-btn--lg adm-btn--full"
                        disabled={recording}
                        style={{ marginTop: 8 }}
                      >
                        {recording ? '⏳ Recording Decision…' : '⚖️ Record Official Decision'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Previous decisions (notes) */}
                {activeReport.internalNotes?.some((n) => n.noteText?.startsWith('DECISION TYPE:')) && (
                  <div className="adm-card adm-card--section">
                    <div className="adm-card__header"><h3>📋 Previous Decisions</h3></div>
                    <div className="adm-notes-list">
                      {activeReport.internalNotes
                        .filter((n) => n.noteText?.startsWith('DECISION TYPE:'))
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .map((n) => (
                          <div key={n.id} className="adm-note-item" style={{ borderLeftColor: 'var(--adm-amber)' }}>
                            <div className="adm-note-item__meta">
                              <strong>{n.officerFullName}</strong>
                              <span>·</span>
                              <span>{fmt(n.createdAt)}</span>
                              <span className="adm-badge adm-badge--investigating">Decision</span>
                            </div>
                            <p className="adm-note-item__text" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                              {n.noteText}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
