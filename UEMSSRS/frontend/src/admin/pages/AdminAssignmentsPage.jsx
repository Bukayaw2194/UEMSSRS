import React, { useEffect, useState, useCallback } from 'react'
import { listAdminReports, listAdminOfficers, updateAdminReport, getAdminCategories, extractError } from '../adminApi'
import PageHeader  from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import Spinner     from '../components/Spinner'
import Alert       from '../components/Alert'
import EmptyState  from '../components/EmptyState'
import { Link }    from 'react-router-dom'

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const ASSIGNABLE_STATUSES = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING']

export default function AdminAssignmentsPage() {
  const [reports,    setReports]    = useState([])
  const [officers,   setOfficers]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState('')
  const [page,       setPage]       = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  const [filterStatus,   setFilterStatus]   = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterAssigned, setFilterAssigned] = useState('') // 'unassigned' | '' | officerId

  const [assignModal, setAssignModal] = useState(null) // report object
  const [assignOfficerId, setAssignOfficerId] = useState('')
  const [assignStatus,    setAssignStatus]    = useState('')
  const [assignComment,   setAssignComment]   = useState('')
  const [assigning,       setAssigning]       = useState(false)
  const [assignErr,       setAssignErr]       = useState('')
  const [assignOk,        setAssignOk]        = useState('')
  const [successMsg,      setSuccessMsg]      = useState('')

  useEffect(() => {
    getAdminCategories().then((r) => setCategories(r.data)).catch(() => {})
    listAdminOfficers().then((r) => setOfficers(r.data)).catch(() => {})
  }, [])

  const fetchReports = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, size: 25 }
    if (filterStatus)   params.status = filterStatus
    if (filterCategory) params.categoryId = filterCategory
    listAdminReports(params)
      .then((r) => {
        let items = r.data.content || []
        if (filterAssigned === 'unassigned') {
          items = items.filter((rep) => !rep.assignedToFullName && ASSIGNABLE_STATUSES.includes(rep.status))
        }
        setReports(items)
        setTotalPages(r.data.totalPages || 0)
        setTotalElements(r.data.totalElements || 0)
      })
      .catch(() => setError('Failed to load cases.'))
      .finally(() => setLoading(false))
  }, [page, filterStatus, filterCategory, filterAssigned])

  useEffect(() => { fetchReports() }, [fetchReports])

  const openAssign = (rep) => {
    setAssignModal(rep)
    setAssignOfficerId(rep.assignedToId ? String(rep.assignedToId) : '')
    setAssignStatus(rep.status)
    setAssignComment('')
    setAssignErr('')
    setAssignOk('')
  }

  const handleAssign = async (e) => {
    e.preventDefault()
    setAssignErr('')
    setAssigning(true)
    try {
      await updateAdminReport(assignModal.caseReference, {
        status:       assignStatus,
        assignedToId: assignOfficerId ? Number(assignOfficerId) : undefined,
        comment:      assignComment.trim() || undefined,
      })
      setAssignOk('Case assignment updated successfully.')
      setSuccessMsg('Assignment saved.')
      fetchReports()
    } catch (err) {
      setAssignErr(extractError(err))
    } finally {
      setAssigning(false)
    }
  }

  // Workload map: officerId → count
  const workloadMap = reports.reduce((acc, r) => {
    if (r.assignedToId) acc[r.assignedToId] = (acc[r.assignedToId] || 0) + 1
    return acc
  }, {})

  const unassignedCount = reports.filter(
    (r) => !r.assignedToFullName && ASSIGNABLE_STATUSES.includes(r.status)
  ).length

  return (
    <div className="adm-page">
      <PageHeader
        icon="👤"
        title="Case Assignments"
        subtitle={`${totalElements} cases total · ${unassignedCount} unassigned`}
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={fetchReports}>↻ Refresh</button>
        }
      />

      {error      && <Alert type="danger"  onDismiss={() => setError('')}>{error}</Alert>}
      {successMsg && <Alert type="success" onDismiss={() => setSuccessMsg('')}>{successMsg}</Alert>}

      {/* Officer workload summary */}
      {officers.length > 0 && (
        <div className="adm-card adm-card--section">
          <div className="adm-card__header"><h3>👥 Officer Workload</h3></div>
          <div style={{ padding: '14px 20px 20px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {officers.map((o) => (
              <div key={o.id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 14px',
                background: 'var(--adm-surface-alt)',
                border: '1px solid var(--adm-border)',
                borderRadius: 'var(--adm-radius)',
                minWidth: 180,
              }}>
                <div className="adm-officer-avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
                  {o.fullName[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--adm-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {o.fullName}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>
                    {o.role.replace(/_/g, ' ')}
                  </div>
                </div>
                <div style={{
                  fontWeight: 800,
                  fontSize: 18,
                  color: (workloadMap[o.id] || 0) > 5 ? 'var(--adm-red)' : 'var(--adm-navy)',
                  minWidth: 24,
                  textAlign: 'right',
                }}>
                  {workloadMap[o.id] || 0}
                </div>
              </div>
            ))}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px',
              background: unassignedCount > 0 ? 'var(--adm-red-light)' : 'var(--adm-surface-alt)',
              border: `1px solid ${unassignedCount > 0 ? '#fca5a5' : 'var(--adm-border)'}`,
              borderRadius: 'var(--adm-radius)',
              minWidth: 160,
            }}>
              <span style={{ fontSize: 20 }}>⚠️</span>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: unassignedCount > 0 ? 'var(--adm-red)' : 'var(--adm-text)' }}>
                  Unassigned
                </div>
                <div style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>Active cases</div>
              </div>
              <div style={{ fontWeight: 800, fontSize: 18, color: unassignedCount > 0 ? 'var(--adm-red)' : 'var(--adm-text)', minWidth: 24, textAlign: 'right' }}>
                {unassignedCount}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="adm-filter-bar">
        <select
          className="adm-input adm-input--sm"
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(0) }}
        >
          <option value="">All Statuses</option>
          {ASSIGNABLE_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select
          className="adm-input adm-input--sm"
          value={filterCategory}
          onChange={(e) => { setFilterCategory(e.target.value); setPage(0) }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <button
          className={`adm-btn adm-btn--sm ${filterAssigned === 'unassigned' ? 'adm-btn--danger' : 'adm-btn--ghost'}`}
          onClick={() => { setFilterAssigned(filterAssigned === 'unassigned' ? '' : 'unassigned'); setPage(0) }}
        >
          {filterAssigned === 'unassigned' ? '⚠️ Unassigned Only ✕' : '⚠️ Show Unassigned'}
        </button>
        {(filterStatus || filterCategory || filterAssigned) && (
          <button
            className="adm-btn adm-btn--ghost adm-btn--sm"
            onClick={() => { setFilterStatus(''); setFilterCategory(''); setFilterAssigned(''); setPage(0) }}
          >
            Clear All
          </button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : reports.length === 0 ? (
        <EmptyState icon="👤" title="No cases found" message="No cases match the current filters." />
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Case Reference</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Incident Date</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} style={!r.assignedToFullName && ASSIGNABLE_STATUSES.includes(r.status) ? { background: '#fff9f9' } : {}}>
                    <td><span className="adm-case-ref">{r.caseReference}</span></td>
                    <td style={{ fontSize: 13 }}>{r.categoryLabel}</td>
                    <td><StatusBadge status={r.status} showIcon /></td>
                    <td>
                      {r.assignedToFullName ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="adm-officer-avatar" style={{ width: 26, height: 26, fontSize: 11 }}>
                            {r.assignedToFullName[0].toUpperCase()}
                          </div>
                          <span style={{ fontSize: 13 }}>{r.assignedToFullName}</span>
                        </div>
                      ) : (
                        <span className="adm-muted adm-unassigned">⚠ Unassigned</span>
                      )}
                    </td>
                    <td style={{ fontSize: 13 }}>{fmtDate(r.incidentDate)}</td>
                    <td style={{ fontSize: 13 }}>{fmtDate(r.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link
                          to={`/admin/reports/${r.caseReference}`}
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                        >
                          View
                        </Link>
                        <button
                          className="adm-btn adm-btn--primary adm-btn--sm"
                          onClick={() => openAssign(r)}
                        >
                          {r.assignedToFullName ? '🔄 Reassign' : '👤 Assign'}
                        </button>
                      </div>
                    </td>
                  </tr>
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

      {/* Assignment modal */}
      {assignModal && (
        <div className="adm-modal-backdrop" onClick={() => setAssignModal(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal__header">
              <h3>{assignModal.assignedToFullName ? 'Reassign Case' : 'Assign Case'}</h3>
              <button className="adm-modal__close" onClick={() => setAssignModal(null)}>✕</button>
            </div>
            <div className="adm-modal__body">
              <div style={{ marginBottom: 16, padding: '10px 14px', background: 'var(--adm-navy-light)', borderRadius: 'var(--adm-radius)' }}>
                <div style={{ fontSize: 12, color: 'var(--adm-text-muted)', marginBottom: 4 }}>Case</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="adm-case-ref">{assignModal.caseReference}</span>
                  <StatusBadge status={assignModal.status} />
                  <span style={{ fontSize: 13, color: 'var(--adm-text-muted)' }}>{assignModal.categoryLabel}</span>
                </div>
              </div>

              {assignErr && <Alert type="danger" onDismiss={() => setAssignErr('')}>{assignErr}</Alert>}
              {assignOk  && <Alert type="success">{assignOk}</Alert>}

              {!assignOk && (
                <form onSubmit={handleAssign} className="adm-form">
                  <div className="adm-form-group">
                    <label>Update Status</label>
                    <select
                      className="adm-input"
                      value={assignStatus}
                      onChange={(e) => setAssignStatus(e.target.value)}
                    >
                      {['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED','CLOSED'].map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div className="adm-form-group">
                    <label>Assign To Officer</label>
                    <select
                      className="adm-input"
                      value={assignOfficerId}
                      onChange={(e) => setAssignOfficerId(e.target.value)}
                    >
                      <option value="">— Unassigned —</option>
                      {officers.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.fullName} · {o.role.replace(/_/g, ' ')} ({workloadMap[o.id] || 0} cases)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="adm-form-group">
                    <label>Comment (optional)</label>
                    <input
                      className="adm-input"
                      value={assignComment}
                      onChange={(e) => setAssignComment(e.target.value)}
                      placeholder="Reason for assignment or notes…"
                      maxLength={1000}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                    <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setAssignModal(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={assigning}>
                      {assigning ? '⏳ Saving…' : '✔ Save Assignment'}
                    </button>
                  </div>
                </form>
              )}

              {assignOk && (
                <div style={{ textAlign: 'center', padding: '8px 0' }}>
                  <button className="adm-btn adm-btn--ghost" onClick={() => setAssignModal(null)}>
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
