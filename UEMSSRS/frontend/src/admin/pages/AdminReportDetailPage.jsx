import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../AuthContext'
import {
  getAdminReport, updateAdminReport, addAdminNote,
  listAdminOfficers, getEvidenceDownloadUrl, extractError,
} from '../adminApi'
import PageHeader from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import Spinner    from '../components/Spinner'
import Alert      from '../components/Alert'

const ALL_STATUSES = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED','CLOSED']

// Roles that can update status/assignment
const CAN_UPDATE_ROLES = [
  'INTAKE_OFFICER','CASE_MANAGER','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER','OFFICER',
]
// Roles that can add notes
const CAN_NOTE_ROLES = [
  'INTAKE_OFFICER','CASE_MANAGER','INVESTIGATOR','DECISION_AUTHORITY',
  'SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER','OFFICER',
]

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

function fmtBytes(b) {
  if (!b) return '—'
  if (b < 1024)      return `${b} B`
  if (b < 1_048_576) return `${(b / 1024).toFixed(0)} KB`
  return `${(b / 1_048_576).toFixed(1)} MB`
}

function mimeIcon(mime) {
  if (!mime) return '📎'
  if (mime.startsWith('image/'))  return '🖼️'
  if (mime === 'application/pdf') return '📄'
  if (mime.includes('word'))      return '📝'
  if (mime === 'text/plain')      return '📃'
  if (mime === 'video/mp4')       return '🎬'
  return '📎'
}

export default function AdminReportDetailPage() {
  const { caseRef } = useParams()
  const { user }    = useAuth()

  const canUpdate = CAN_UPDATE_ROLES.includes(user?.role)
  const canNote   = CAN_NOTE_ROLES.includes(user?.role)

  const [report,   setReport]   = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [officers, setOfficers] = useState([])

  // Update form
  const [updStatus,  setUpdStatus]  = useState('')
  const [updAssign,  setUpdAssign]  = useState('')
  const [updComment, setUpdComment] = useState('')
  const [updating,   setUpdating]   = useState(false)
  const [updErr,     setUpdErr]     = useState('')
  const [updOk,      setUpdOk]      = useState('')

  // Note form
  const [noteText,     setNoteText]     = useState('')
  const [noteInternal, setNoteInternal] = useState(true)
  const [addingNote,   setAddingNote]   = useState(false)
  const [noteErr,      setNoteErr]      = useState('')
  const [noteOk,       setNoteOk]       = useState('')

  const load = () => {
    setLoading(true)
    getAdminReport(caseRef)
      .then((r) => {
        setReport(r.data)
        setUpdStatus(r.data.status)
        setUpdAssign(r.data.assignedToId ? String(r.data.assignedToId) : '')
      })
      .catch(() => setError('Could not load report.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    if (canUpdate) {
      listAdminOfficers().then((r) => setOfficers(r.data)).catch(() => {})
    }
  }, [caseRef])

  const handleUpdate = async (e) => {
    e.preventDefault()
    setUpdErr('')
    setUpdOk('')
    setUpdating(true)
    try {
      const body = {
        status:       updStatus,
        assignedToId: updAssign ? Number(updAssign) : undefined,
        comment:      updComment.trim() || undefined,
      }
      const res = await updateAdminReport(caseRef, body)
      setReport(res.data)
      setUpdStatus(res.data.status)
      setUpdAssign(res.data.assignedToId ? String(res.data.assignedToId) : '')
      setUpdComment('')
      setUpdOk('Report updated successfully.')
    } catch (err) {
      setUpdErr(extractError(err))
    } finally {
      setUpdating(false)
    }
  }

  const handleNote = async (e) => {
    e.preventDefault()
    setNoteErr('')
    setNoteOk('')
    if (!noteText.trim()) { setNoteErr('Note text is required.'); return }
    setAddingNote(true)
    try {
      await addAdminNote(caseRef, { noteText: noteText.trim(), internal: noteInternal })
      setNoteText('')
      setNoteOk('Note added.')
      load()
    } catch (err) {
      setNoteErr(extractError(err))
    } finally {
      setAddingNote(false)
    }
  }

  if (loading) return <Spinner />

  if (error) return (
    <div className="adm-page">
      <Alert type="danger">{error}</Alert>
      <Link to="/admin/reports" className="adm-back-link">← Back to Reports</Link>
    </div>
  )

  return (
    <div className="adm-page">
      <Link to="/admin/reports" className="adm-back-link">← All Reports</Link>

      <PageHeader
        icon="📋"
        title={report.caseReference}
        subtitle={`${report.categoryLabel} · ${report.anonymous ? 'Anonymous' : 'Identified'} · Submitted ${fmt(report.createdAt)}`}
        action={<StatusBadge status={report.status} showIcon />}
      />

      {/* ── Incident details ── */}
      <div className="adm-card adm-card--section">
        <div className="adm-card__header">
          <h3>📋 Incident Details</h3>
          <span style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>
            Last updated {fmt(report.updatedAt)}
          </span>
        </div>
        <div className="adm-detail-grid">
          <div className="adm-detail-field">
            <label>Category</label>
            <p>{report.categoryLabel} <span className="adm-muted" style={{ fontSize: 11 }}>({report.categoryCode})</span></p>
          </div>
          <div className="adm-detail-field">
            <label>Status</label>
            <p><StatusBadge status={report.status} showIcon /></p>
          </div>
          <div className="adm-detail-field">
            <label>Incident Date</label>
            <p>{fmtDate(report.incidentDate)}</p>
          </div>
          <div className="adm-detail-field">
            <label>Location</label>
            <p>{report.incidentLocation || '—'}</p>
          </div>
          <div className="adm-detail-field">
            <label>People Involved</label>
            <p>{report.peopleInvolved || '—'}</p>
          </div>
          <div className="adm-detail-field">
            <label>Assigned To</label>
            <p>
              {report.assignedToFullName ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="adm-officer-avatar" style={{ width: 24, height: 24, fontSize: 10 }}>
                    {report.assignedToFullName[0].toUpperCase()}
                  </div>
                  {report.assignedToFullName}
                </span>
              ) : (
                <span className="adm-muted adm-unassigned">Unassigned</span>
              )}
            </p>
          </div>
          <div className="adm-detail-field">
            <label>Submitted</label>
            <p>{fmt(report.createdAt)}</p>
          </div>
          <div className="adm-detail-field">
            <label>Submission Type</label>
            <p>
              <span className={`adm-badge ${report.anonymous ? 'adm-badge--anon' : 'adm-badge--identified'}`}>
                {report.anonymous ? '🕵️ Anonymous' : '👤 Identified'}
              </span>
            </p>
          </div>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div className="adm-detail-field">
            <label>Description</label>
            <div className="adm-description-box">{report.description}</div>
          </div>
        </div>
      </div>

      {/* ── Reporter contact (identified only) ── */}
      {!report.anonymous && (report.reporterName || report.reporterEmail || report.reporterPhone) && (
        <div className="adm-card adm-card--section">
          <div className="adm-card__header">
            <h3>👤 Reporter Contact</h3>
            <span className="adm-badge adm-badge--identified">Identified Report</span>
          </div>
          <div className="adm-detail-grid">
            {report.reporterName  && (
              <div className="adm-detail-field"><label>Name</label><p>{report.reporterName}</p></div>
            )}
            {report.reporterEmail && (
              <div className="adm-detail-field">
                <label>Email</label>
                <p><a href={`mailto:${report.reporterEmail}`} className="adm-link">{report.reporterEmail}</a></p>
              </div>
            )}
            {report.reporterPhone && (
              <div className="adm-detail-field"><label>Phone</label><p>{report.reporterPhone}</p></div>
            )}
          </div>
        </div>
      )}

      {report.anonymous && (
        <div className="adm-alert adm-alert--info" style={{ marginBottom: 20 }}>
          <span>🕵️</span>
          <div>
            This is an anonymous report. The reporter's identity is not stored and must not be inferred or investigated.
          </div>
        </div>
      )}

      {/* ── Evidence files ── */}
      {report.evidenceFiles?.length > 0 && (
        <div className="adm-card adm-card--section">
          <div className="adm-card__header">
            <h3>📎 Evidence Files ({report.evidenceFiles.length})</h3>
            <span style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>
              Downloads are audited
            </span>
          </div>
          <ul className="adm-file-list">
            {report.evidenceFiles.map((f) => (
              <li key={f.id} className="adm-file-item">
                <span className="adm-file-item__icon">{mimeIcon(f.mimeType)}</span>
                <span className="adm-file-item__name">{f.originalName}</span>
                <span className="adm-file-item__size">{fmtBytes(f.fileSizeBytes)}</span>
                <span className="adm-muted" style={{ fontSize: 11 }}>{f.mimeType}</span>
                <span className="adm-muted" style={{ fontSize: 11 }}>{fmt(f.uploadedAt)}</span>
                <a
                  href={getEvidenceDownloadUrl(f.id)}
                  className="adm-btn adm-btn--secondary adm-btn--sm"
                  download
                  title="This download will be logged"
                >
                  ⬇ Download
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Update status/assignment ── */}
      {canUpdate && (
        <div className="adm-card adm-card--section">
          <div className="adm-card__header"><h3>🔄 Update Report</h3></div>
          <div style={{ padding: '16px 20px 20px' }}>
            {updErr && <Alert type="danger"  onDismiss={() => setUpdErr('')}>{updErr}</Alert>}
            {updOk  && <Alert type="success" onDismiss={() => setUpdOk('')}>{updOk}</Alert>}
            <form onSubmit={handleUpdate} className="adm-form">
              <div className="adm-form-row">
                <div className="adm-form-group">
                  <label htmlFor="upd-status">Status <span className="adm-required">*</span></label>
                  <select
                    id="upd-status"
                    className="adm-input"
                    value={updStatus}
                    onChange={(e) => setUpdStatus(e.target.value)}
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div className="adm-form-group">
                  <label htmlFor="upd-assign">Assign To Officer</label>
                  <select
                    id="upd-assign"
                    className="adm-input"
                    value={updAssign}
                    onChange={(e) => setUpdAssign(e.target.value)}
                  >
                    <option value="">— Unassigned —</option>
                    {officers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.fullName} ({o.role.replace(/_/g, ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="adm-form-group">
                <label htmlFor="upd-comment">Comment (optional)</label>
                <input
                  id="upd-comment"
                  className="adm-input"
                  value={updComment}
                  onChange={(e) => setUpdComment(e.target.value)}
                  placeholder="Reason for change or notes for the record"
                  maxLength={1000}
                />
              </div>
              <button
                type="submit"
                className="adm-btn adm-btn--primary"
                disabled={updating}
              >
                {updating ? '⏳ Saving…' : '✔ Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Case notes ── */}
      {canNote && (
        <div className="adm-card adm-card--section">
          <div className="adm-card__header"><h3>💬 Case Notes</h3></div>
          <div style={{ padding: '16px 20px 20px' }}>
            {noteErr && <Alert type="danger"  onDismiss={() => setNoteErr('')}>{noteErr}</Alert>}
            {noteOk  && <Alert type="success" onDismiss={() => setNoteOk('')}>{noteOk}</Alert>}
            <form onSubmit={handleNote} className="adm-form">
              <div className="adm-form-group">
                <label htmlFor="note-text">Add Note</label>
                <textarea
                  id="note-text"
                  className="adm-input adm-textarea"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={4}
                  maxLength={10000}
                  placeholder="Record investigation activities, interview notes, or decision rationale…"
                />
                <div className="adm-char-count">{noteText.length} / 10,000</div>
              </div>
              <div className="adm-form-inline">
                <label className="adm-checkbox-label">
                  <input
                    type="checkbox"
                    checked={noteInternal}
                    onChange={(e) => setNoteInternal(e.target.checked)}
                  />
                  <span>Internal note (officer-only, not visible to reporter)</span>
                </label>
                <button
                  type="submit"
                  className="adm-btn adm-btn--primary"
                  disabled={addingNote}
                >
                  {addingNote ? '⏳ Adding…' : '➕ Add Note'}
                </button>
              </div>
            </form>
          </div>

          {report.internalNotes?.length > 0 && (
            <div className="adm-notes-list">
              <div className="adm-notes-list__header">
                Notes ({report.internalNotes.length})
              </div>
              {[...report.internalNotes]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((n) => (
                  <div key={n.id} className="adm-note-item">
                    <div className="adm-note-item__meta">
                      <strong>{n.officerFullName}</strong>
                      <span className="adm-muted">·</span>
                      <span className="adm-muted">{fmt(n.createdAt)}</span>
                      {n.internal && <span className="adm-badge adm-badge--internal">Internal</span>}
                    </div>
                    <p className="adm-note-item__text">{n.noteText}</p>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ── Status history ── */}
      {report.statusHistory?.length > 0 && (
        <div className="adm-card adm-card--section">
          <div className="adm-card__header"><h3>📜 Status History</h3></div>
          <div className="adm-timeline">
            {[...report.statusHistory]
              .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))
              .map((h, i) => (
                <div key={i} className="adm-timeline__item">
                  <div className="adm-timeline__dot" />
                  <div className="adm-timeline__body">
                    <div className="adm-timeline__head">
                      {h.fromStatus ? (
                        <>
                          <StatusBadge status={h.fromStatus} />
                          <span className="adm-muted" style={{ fontSize: 12 }}>→</span>
                          <StatusBadge status={h.toStatus} showIcon />
                        </>
                      ) : (
                        <StatusBadge status={h.toStatus} showIcon />
                      )}
                      <span className="adm-muted adm-timeline__date">{fmt(h.changedAt)}</span>
                    </div>
                    <div className="adm-timeline__meta">
                      <span>by <strong>{h.officerFullName || 'System'}</strong></span>
                      {h.comment && (
                        <span className="adm-timeline__comment">"{h.comment}"</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
