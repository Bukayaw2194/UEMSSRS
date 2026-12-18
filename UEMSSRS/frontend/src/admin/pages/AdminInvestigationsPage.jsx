import React, { useEffect, useState, useCallback } from 'react'
import { listAdminReports, getAdminReport, addAdminNote, updateAdminReport, listAdminOfficers, extractError } from '../adminApi'
import { useAuth } from '../../AuthContext'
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

const INVESTIGATION_STATUSES = ['ASSIGNED', 'INVESTIGATING']

export default function AdminInvestigationsPage() {
  const { user }   = useAuth()
  const [reports,  setReports]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [page,     setPage]     = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [officers, setOfficers] = useState([])

  // Investigation detail panel
  const [activeReport,  setActiveReport]  = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [noteText,      setNoteText]      = useState('')
  const [noteInternal,  setNoteInternal]  = useState(true)
  const [addingNote,    setAddingNote]    = useState(false)
  const [noteErr,       setNoteErr]       = useState('')
  const [noteOk,        setNoteOk]        = useState('')
  const [statusUpdate,  setStatusUpdate]  = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updateErr,     setUpdateErr]     = useState('')
  const [updateOk,      setUpdateOk]      = useState('')

  useEffect(() => {
    listAdminOfficers().then((r) => setOfficers(r.data)).catch(() => {})
  }, [])

  const fetchReports = useCallback(() => {
    setLoading(true)
    setError('')
    listAdminReports({ page, size: 20, status: 'INVESTIGATING' })
      .then((r) => {
        setReports(r.data.content || [])
        setTotalPages(r.data.totalPages || 0)
      })
      .catch(() => setError('Failed to load investigations.'))
      .finally(() => setLoading(false))
  }, [page])

  useEffect(() => { fetchReports() }, [fetchReports])

  const openDetail = (rep) => {
    setDetailLoading(true)
    setActiveReport(null)
    setNoteText('')
    setNoteErr('')
    setNoteOk('')
    setUpdateErr('')
    setUpdateOk('')
    getAdminReport(rep.caseReference)
      .then((r) => {
        setActiveReport(r.data)
        setStatusUpdate(r.data.status)
      })
      .catch(() => setError('Could not load report detail.'))
      .finally(() => setDetailLoading(false))
  }

  const handleAddNote = async (e) => {
    e.preventDefault()
    if (!noteText.trim()) { setNoteErr('Note text is required.'); return }
    setNoteErr('')
    setAddingNote(true)
    try {
      await addAdminNote(activeReport.caseReference, { noteText: noteText.trim(), internal: noteInternal })
      setNoteText('')
      setNoteOk('Investigation note recorded.')
      // Refresh detail
      const res = await getAdminReport(activeReport.caseReference)
      setActiveReport(res.data)
    } catch (err) {
      setNoteErr(extractError(err))
    } finally {
      setAddingNote(false)
    }
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault()
    setUpdateErr('')
    setUpdateOk('')
    setUpdatingStatus(true)
    try {
      const res = await updateAdminReport(activeReport.caseReference, { status: statusUpdate })
      setActiveReport((prev) => ({ ...prev, status: res.data.status }))
      setUpdateOk('Status updated.')
      fetchReports()
    } catch (err) {
      setUpdateErr(extractError(err))
    } finally {
      setUpdatingStatus(false)
    }
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="🔎"
        title="Investigations"
        subtitle="Cases currently under active investigation"
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={fetchReports}>↻ Refresh</button>
        }
      />

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      <div style={{ display: 'grid', gridTemplateColumns: activeReport ? '1fr 1fr' : '1fr', gap: 20 }}>
        {/* Left: list */}
        <div>
          {loading ? (
            <Spinner />
          ) : reports.length === 0 ? (
            <EmptyState
              icon="🔎"
              title="No active investigations"
              message="No cases are currently at the INVESTIGATING stage."
              action={
                <Link to="/admin/cases" className="adm-btn adm-btn--ghost">View All Cases</Link>
              }
            />
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="adm-card"
                    style={{
                      cursor: 'pointer',
                      border: activeReport?.caseReference === r.caseReference
                        ? '2px solid var(--adm-navy)'
                        : '1px solid var(--adm-border)',
                      transition: 'border-color .15s',
                    }}
                    onClick={() => openDetail(r)}
                  >
                    <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <span className="adm-case-ref">{r.caseReference}</span>
                      <StatusBadge status={r.status} showIcon />
                      <span style={{ fontSize: 13, color: 'var(--adm-text-muted)', flex: 1 }}>{r.categoryLabel}</span>
                      {r.assignedToFullName && (
                        <span style={{ fontSize: 12, color: 'var(--adm-navy)', fontWeight: 500 }}>
                          👤 {r.assignedToFullName}
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>
                        {fmtDate(r.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="adm-pagination" style={{ padding: '8px 0' }}>
                  <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
                  <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>‹</button>
                  <span style={{ fontSize: 13, padding: '0 8px' }}>{page + 1} / {totalPages}</span>
                  <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>›</button>
                  <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: detail */}
        {(activeReport || detailLoading) && (
          <div>
            {detailLoading ? (
              <Spinner />
            ) : activeReport ? (
              <div>
                {/* Header */}
                <div className="adm-card adm-card--section">
                  <div className="adm-card__header">
                    <div>
                      <span className="adm-case-ref">{activeReport.caseReference}</span>
                      <span style={{ marginLeft: 10 }}><StatusBadge status={activeReport.status} showIcon /></span>
                    </div>
                    <Link
                      to={`/admin/reports/${activeReport.caseReference}`}
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                    >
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
                  <div style={{ padding: '0 20px 16px' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 4 }}>
                      Description
                    </div>
                    <div className="adm-description-box" style={{ maxHeight: 120 }}>
                      {activeReport.description}
                    </div>
                  </div>
                </div>

                {/* Update status */}
                <div className="adm-card adm-card--section">
                  <div className="adm-card__header"><h3>🔄 Update Status</h3></div>
                  <div style={{ padding: '14px 20px 20px' }}>
                    {updateErr && <Alert type="danger" onDismiss={() => setUpdateErr('')}>{updateErr}</Alert>}
                    {updateOk  && <Alert type="success" onDismiss={() => setUpdateOk('')}>{updateOk}</Alert>}
                    <form onSubmit={handleStatusUpdate} className="adm-form" style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                      <div className="adm-form-group" style={{ flex: 1, marginBottom: 0 }}>
                        <label>Investigation Status</label>
                        <select
                          className="adm-input"
                          value={statusUpdate}
                          onChange={(e) => setStatusUpdate(e.target.value)}
                        >
                          {['ASSIGNED','INVESTIGATING','RESOLVED','CLOSED'].map((s) => (
                            <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="adm-btn adm-btn--primary"
                        disabled={updatingStatus}
                        style={{ marginBottom: 0 }}
                      >
                        {updatingStatus ? '⏳' : '✔ Update'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Add investigation note */}
                <div className="adm-card adm-card--section">
                  <div className="adm-card__header"><h3>📝 Record Investigation Activity</h3></div>
                  <div style={{ padding: '14px 20px 20px' }}>
                    {noteErr && <Alert type="danger" onDismiss={() => setNoteErr('')}>{noteErr}</Alert>}
                    {noteOk  && <Alert type="success" onDismiss={() => setNoteOk('')}>{noteOk}</Alert>}
                    <form onSubmit={handleAddNote} className="adm-form">
                      <div className="adm-form-group">
                        <label>Investigation Note</label>
                        <textarea
                          className="adm-input adm-textarea"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          rows={4}
                          maxLength={10000}
                          placeholder="Record interview notes, findings, evidence reviewed, action taken…"
                        />
                        <div className="adm-char-count">{noteText.length} / 10,000</div>
                      </div>
                      <div className="adm-form-inline">
                        <label className="adm-checkbox-label">
                          <input type="checkbox" checked={noteInternal} onChange={(e) => setNoteInternal(e.target.checked)} />
                          <span>Internal note (officer-only)</span>
                        </label>
                        <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm" disabled={addingNote}>
                          {addingNote ? '⏳' : '➕ Record Activity'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Investigation notes */}
                {activeReport.internalNotes?.length > 0 && (
                  <div className="adm-card adm-card--section">
                    <div className="adm-card__header">
                      <h3>📋 Investigation Notes ({activeReport.internalNotes.length})</h3>
                    </div>
                    <div className="adm-notes-list">
                      {[...activeReport.internalNotes]
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .map((n) => (
                          <div key={n.id} className="adm-note-item">
                            <div className="adm-note-item__meta">
                              <strong>{n.officerFullName}</strong>
                              <span>·</span>
                              <span>{fmt(n.createdAt)}</span>
                              {n.internal && <span className="adm-badge adm-badge--internal">Internal</span>}
                            </div>
                            <p className="adm-note-item__text">{n.noteText}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
