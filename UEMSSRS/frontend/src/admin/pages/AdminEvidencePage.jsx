import React, { useEffect, useState, useCallback } from 'react'
import { listAdminReports, getAdminReport, getEvidenceDownloadUrl } from '../adminApi'
import PageHeader  from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import Spinner     from '../components/Spinner'
import Alert       from '../components/Alert'
import EmptyState  from '../components/EmptyState'
import { Link }    from 'react-router-dom'

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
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
  if (mime.startsWith('image/'))   return '🖼️'
  if (mime === 'application/pdf')  return '📄'
  if (mime.includes('word'))       return '📝'
  if (mime === 'text/plain')       return '📃'
  if (mime === 'video/mp4')        return '🎬'
  return '📎'
}

export default function AdminEvidencePage() {
  const [reports,      setReports]      = useState([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')
  const [page,         setPage]         = useState(0)
  const [totalPages,   setTotalPages]   = useState(0)
  const [totalElements,setTotalElements]= useState(0)

  // Expanded row: load full evidence for a specific report
  const [expandedRef,  setExpandedRef]  = useState(null)
  const [expandedData, setExpandedData] = useState(null)
  const [expandLoading,setExpandLoading]= useState(false)

  const fetchAll = useCallback(() => {
    setLoading(true)
    setError('')
    listAdminReports({ page, size: 25 })
      .then((r) => {
        setReports(r.data.content || [])
        setTotalPages(r.data.totalPages || 0)
        setTotalElements(r.data.totalElements || 0)
      })
      .catch(() => setError('Failed to load evidence data.'))
      .finally(() => setLoading(false))
  }, [page])

  useEffect(() => { fetchAll() }, [fetchAll])

  const toggleExpand = (caseRef) => {
    if (expandedRef === caseRef) {
      setExpandedRef(null)
      setExpandedData(null)
      return
    }
    setExpandedRef(caseRef)
    setExpandedData(null)
    setExpandLoading(true)
    getAdminReport(caseRef)
      .then((r) => setExpandedData(r.data))
      .catch(() => setError('Could not load evidence for this report.'))
      .finally(() => setExpandLoading(false))
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="🔒"
        title="Evidence Management"
        subtitle={`Secure access to ${totalElements} case evidence records`}
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={fetchAll}>↻ Refresh</button>
        }
      />

      <div className="adm-alert adm-alert--warning" style={{ marginBottom: 24 }}>
        <span>⚠️</span>
        <div>
          Evidence downloads are logged in the audit trail. Only access evidence relevant to your
          authorised cases. All downloads are recorded with your officer ID, timestamp and IP address.
        </div>
      </div>

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {loading ? (
        <Spinner />
      ) : reports.length === 0 ? (
        <EmptyState
          icon="🔒"
          title="No reports found"
          message="Reports with evidence attachments will appear here."
        />
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Case Reference</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Submission Type</th>
                  <th>Submitted</th>
                  <th>Evidence</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <React.Fragment key={r.id}>
                    <tr>
                      <td><span className="adm-case-ref">{r.caseReference}</span></td>
                      <td style={{ fontSize: 13 }}>{r.categoryLabel}</td>
                      <td><StatusBadge status={r.status} showIcon /></td>
                      <td>
                        <span className={`adm-badge ${r.anonymous ? 'adm-badge--anon' : 'adm-badge--identified'}`}>
                          {r.anonymous ? 'Anonymous' : 'Identified'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>{fmt(r.createdAt)}</td>
                      <td>
                        <button
                          className={`adm-btn adm-btn--sm ${expandedRef === r.caseReference ? 'adm-btn--primary' : 'adm-btn--ghost'}`}
                          onClick={() => toggleExpand(r.caseReference)}
                        >
                          🔒 {expandedRef === r.caseReference ? 'Hide' : 'View Evidence'}
                        </button>
                      </td>
                      <td>
                        <Link
                          to={`/admin/reports/${r.caseReference}`}
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                        >
                          Full Report →
                        </Link>
                      </td>
                    </tr>

                    {/* Expanded evidence row */}
                    {expandedRef === r.caseReference && (
                      <tr>
                        <td colSpan={7} style={{ padding: 0, background: 'var(--adm-navy-light)' }}>
                          <div style={{ padding: '16px 20px' }}>
                            {expandLoading ? (
                              <div style={{ padding: '12px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span className="adm-spinner-inline" />
                                <span style={{ fontSize: 13, color: 'var(--adm-text-muted)' }}>Loading evidence…</span>
                              </div>
                            ) : expandedData?.evidenceFiles?.length > 0 ? (
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--adm-navy)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 10 }}>
                                  Evidence Files ({expandedData.evidenceFiles.length})
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                  {expandedData.evidenceFiles.map((f) => (
                                    <div
                                      key={f.id}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        padding: '10px 14px',
                                        background: 'var(--adm-white)',
                                        border: '1px solid var(--adm-border)',
                                        borderRadius: 'var(--adm-radius)',
                                        flexWrap: 'wrap',
                                      }}
                                    >
                                      <span style={{ fontSize: 20, flexShrink: 0 }}>{mimeIcon(f.mimeType)}</span>
                                      <div style={{ flex: 1, minWidth: 160 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, wordBreak: 'break-all' }}>
                                          {f.originalName}
                                        </div>
                                        <div style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>
                                          {fmtBytes(f.fileSizeBytes)} · {f.mimeType} · {fmt(f.uploadedAt)}
                                        </div>
                                      </div>
                                      <a
                                        href={getEvidenceDownloadUrl(f.id)}
                                        className="adm-btn adm-btn--primary adm-btn--sm"
                                        download
                                        title="Download evidence (this action will be logged)"
                                      >
                                        ⬇ Download
                                      </a>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <div style={{ fontSize: 13, color: 'var(--adm-text-muted)', fontStyle: 'italic', padding: '8px 0' }}>
                                No evidence files attached to this report.
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="adm-pagination">
              <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
              <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>‹</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(0, page - 2) + i
                if (p >= totalPages) return null
                return (
                  <button key={p} onClick={() => setPage(p)} className={p === page ? 'active' : ''}>{p + 1}</button>
                )
              })}
              <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>›</button>
              <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
            </div>
          )}
        </>
      )}

      {/* Security policy */}
      <div className="adm-card adm-card--section" style={{ marginTop: 24 }}>
        <div className="adm-card__header"><h3>🔐 Evidence Security Policy</h3></div>
        <ul className="adm-privacy-list">
          <li>Evidence is stored with server-generated unique filenames, inaccessible by direct URL.</li>
          <li>All downloads require valid JWT authentication and are audited with officer identity and IP address.</li>
          <li>Evidence from anonymous reports must be handled without attempting to identify the reporter.</li>
          <li>Files may only be shared within the authorised case management team.</li>
          <li>Evidence must not be copied to personal devices or external storage without authorisation.</li>
          <li>Report any unauthorised access attempts immediately to the System Administrator.</li>
        </ul>
      </div>
    </div>
  )
}
