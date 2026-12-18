import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getReport, updateReport, addNote, listOfficers, downloadEvidenceUrl } from '../api'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

const STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'INVESTIGATING', 'RESOLVED', 'CLOSED']

function fmt(dt)    { return dt ? new Date(dt).toLocaleString()    : '—' }
function fmtDate(d) { return d  ? new Date(d).toLocaleDateString() : '—' }
function fmtBytes(b) {
  if (b < 1024)      return `${b} B`
  if (b < 1_048_576) return `${(b / 1024).toFixed(0)} KB`
  return `${(b / 1_048_576).toFixed(1)} MB`
}

function extractError(err) {
  const data = err?.response?.data
  if (!data) return 'An unexpected error occurred.'
  if (data.detail)  return data.detail
  if (data.message) return data.message
  if (data.errors)  return Object.values(data.errors).join(' ')
  return 'Operation failed. Please try again.'
}

export default function OfficerReportDetailPage() {
  const { caseRef } = useParams()

  const [report,  setReport]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [officers, setOfficers] = useState([])

  const [updateStatus,  setUpdateStatus]  = useState('')
  const [assignedToId,  setAssignedToId]  = useState('')
  const [comment,       setComment]       = useState('')
  const [updating,      setUpdating]      = useState(false)
  const [updateError,   setUpdateError]   = useState('')
  const [updateSuccess, setUpdateSuccess] = useState('')

  const [noteText,     setNoteText]     = useState('')
  const [noteInternal, setNoteInternal] = useState(true)
  const [addingNote,   setAddingNote]   = useState(false)
  const [noteError,    setNoteError]    = useState('')
  const [noteSuccess,  setNoteSuccess]  = useState('')

  const load = () => {
    setLoading(true)
    getReport(caseRef)
      .then((r) => {
        setReport(r.data)
        setUpdateStatus(r.data.status)
        setAssignedToId(r.data.assignedToId ? String(r.data.assignedToId) : '')
      })
      .catch(() => setError('Could not load report.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    listOfficers().then((r) => setOfficers(r.data)).catch(() => {})
  }, [caseRef])

  const handleUpdate = async (e) => {
    e.preventDefault()
    setUpdateError('')
    setUpdateSuccess('')
    setUpdating(true)
    try {
      const body = {
        status:       updateStatus,
        comment:      comment.trim() || undefined,
        assignedToId: assignedToId ? Number(assignedToId) : undefined,
      }
      const res = await updateReport(caseRef, body)
      setReport(res.data)
      setUpdateStatus(res.data.status)
      setAssignedToId(res.data.assignedToId ? String(res.data.assignedToId) : '')
      setComment('')
      setUpdateSuccess('Report updated successfully.')
    } catch (err) {
      setUpdateError(extractError(err))
    } finally {
      setUpdating(false)
    }
  }

  const handleAddNote = async (e) => {
    e.preventDefault()
    setNoteError('')
    setNoteSuccess('')
    if (!noteText.trim()) { setNoteError('Note text is required.'); return }
    setAddingNote(true)
    try {
      await addNote(caseRef, { noteText: noteText.trim(), internal: noteInternal })
      setNoteText('')
      setNoteSuccess('Note added.')
      load()
    } catch (err) {
      setNoteError(extractError(err))
    } finally {
      setAddingNote(false)
    }
  }

  if (loading) return <Spinner />

  if (error) return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div className="alert alert-danger"><span className="alert-icon">⚠️</span><div>{error}</div></div>
      <Link to="/officer/reports" className="btn btn-secondary">← Back to Reports</Link>
    </div>
  )

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <Link to="/officer/reports" className="back-link">← All Reports</Link>

      <div className="section-header">
        <div>
          <h2 style={{ fontFamily: 'monospace', letterSpacing: 1 }}>{report.caseReference}</h2>
          <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <StatusBadge status={report.status} />
            <span style={{ fontSize: 13, color: 'var(--clr-muted)' }}>{report.categoryLabel}</span>
            {report.anonymous && <span style={{ fontSize: 12, color: 'var(--clr-muted)' }}>· Anonymous</span>}
          </div>
        </div>
      </div>

      <div className="detail-section">
        <h3>📋 Report Details</h3>
        <div className="detail-grid">
          <div className="detail-field"><label>Category</label><p>{report.categoryLabel} <span style={{ color: 'var(--clr-muted)', fontSize: 12 }}>({report.categoryCode})</span></p></div>
          <div className="detail-field"><label>Incident Date</label><p>{fmtDate(report.incidentDate)}</p></div>
          <div className="detail-field"><label>Location</label><p>{report.incidentLocation || '—'}</p></div>
          <div className="detail-field"><label>People Involved</label><p>{report.peopleInvolved || '—'}</p></div>
          <div className="detail-field"><label>Submitted</label><p>{fmt(report.createdAt)}</p></div>
          <div className="detail-field"><label>Last Updated</label><p>{fmt(report.updatedAt)}</p></div>
          <div className="detail-field"><label>Assigned To</label><p>{report.assignedToFullName || <span style={{ color: 'var(--clr-muted)' }}>Unassigned</span>}</p></div>
        </div>
        <div className="detail-field" style={{ marginTop: 4 }}>
          <label>Description</label>
          <p style={{ whiteSpace: 'pre-wrap', background: '#f8fafc', padding: '12px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--clr-border)', marginTop: 4 }}>
            {report.description}
          </p>
        </div>
      </div>

      {!report.anonymous && (report.reporterName || report.reporterEmail || report.reporterPhone) && (
        <div className="detail-section">
          <h3>👤 Reporter Contact</h3>
          <div className="detail-grid">
            {report.reporterName  && <div className="detail-field"><label>Name</label><p>{report.reporterName}</p></div>}
            {report.reporterEmail && <div className="detail-field"><label>Email</label><p><a href={`mailto:${report.reporterEmail}`}>{report.reporterEmail}</a></p></div>}
            {report.reporterPhone && <div className="detail-field"><label>Phone</label><p>{report.reporterPhone}</p></div>}
          </div>
        </div>
      )}

      {report.evidenceFiles?.length > 0 && (
        <div className="detail-section">
          <h3>📎 Evidence Files ({report.evidenceFiles.length})</h3>
          <ul className="file-list">
            {report.evidenceFiles.map((f) => (
              <li key={f.id} className="file-item">
                <span className="file-name">📄 {f.originalName}</span>
                <span className="file-size">{fmtBytes(f.fileSizeBytes)}</span>
                <a href={downloadEvidenceUrl(f.id)} className="btn btn-secondary btn-sm" download>⬇ Download</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="detail-section">
        <h3>🔄 Update Report</h3>
        {updateError   && <div className="alert alert-danger"  style={{ marginBottom: 12 }}><span className="alert-icon">⚠️</span><div>{updateError}</div></div>}
        {updateSuccess && <div className="alert alert-success" style={{ marginBottom: 12 }}><span className="alert-icon">✅</span><div>{updateSuccess}</div></div>}
        <form onSubmit={handleUpdate}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Status <span className="required">*</span></label>
              <select id="status" className="form-control" value={updateStatus} onChange={(e) => setUpdateStatus(e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="assignedTo">Assign To Officer</label>
              <select id="assignedTo" className="form-control" value={assignedToId} onChange={(e) => setAssignedToId(e.target.value)}>
                <option value="">— Unassigned —</option>
                {officers.map((o) => <option key={o.id} value={o.id}>{o.fullName} ({o.role.replace(/_/g, ' ')})</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="comment">Comment (optional)</label>
            <input id="comment" className="form-control" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Reason for status change" maxLength={1000} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={updating}>{updating ? '⏳ Saving…' : '✔ Save Changes'}</button>
        </form>
      </div>

      <div className="detail-section">
        <h3>💬 Add Case Note</h3>
        {noteError   && <div className="alert alert-danger"  style={{ marginBottom: 12 }}><span className="alert-icon">⚠️</span><div>{noteError}</div></div>}
        {noteSuccess && <div className="alert alert-success" style={{ marginBottom: 12 }}><span className="alert-icon">✅</span><div>{noteSuccess}</div></div>}
        <form onSubmit={handleAddNote}>
          <div className="form-group">
            <label htmlFor="noteText">Note</label>
            <textarea id="noteText" className="form-control" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Enter your internal note…" rows={4} maxLength={10000} />
            <div className="char-count">{noteText.length} / 10000</div>
          </div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 400 }}>
              <input type="checkbox" checked={noteInternal} onChange={(e) => setNoteInternal(e.target.checked)} />
              Internal note (not visible to reporter)
            </label>
          </div>
          <button type="submit" className="btn btn-primary" disabled={addingNote}>{addingNote ? '⏳ Adding…' : '➕ Add Note'}</button>
        </form>
        {report.internalNotes?.length > 0 && (
          <div style={{ marginTop: 24 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--clr-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 10 }}>Notes ({report.internalNotes.length})</p>
            {[...report.internalNotes].reverse().map((n) => (
              <div key={n.id} className="note-item">
                <div className="note-meta">
                  <strong>{n.officerFullName}</strong> · {fmt(n.createdAt)}
                  {n.internal && <span style={{ marginLeft: 6, background: '#e0f2fe', color: '#0369a1', borderRadius: 4, padding: '1px 6px', fontSize: 11 }}>internal</span>}
                </div>
                <p style={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{n.noteText}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {report.statusHistory?.length > 0 && (
        <div className="detail-section">
          <h3>📜 Status History</h3>
          {[...report.statusHistory].reverse().map((h, i) => (
            <div key={i} className="note-item">
              <div className="note-meta">{fmt(h.changedAt)} · <strong>{h.officerFullName || 'System'}</strong></div>
              <p style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {h.fromStatus ? <StatusBadge status={h.fromStatus} /> : <span style={{ color: 'var(--clr-muted)', fontSize: 12 }}>—</span>}
                <span style={{ color: 'var(--clr-muted)' }}>→</span>
                <StatusBadge status={h.toStatus} />
                {h.comment && <span style={{ marginLeft: 6, color: 'var(--clr-muted)', fontStyle: 'italic' }}>"{h.comment}"</span>}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
