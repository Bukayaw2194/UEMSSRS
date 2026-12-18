import React, { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listAdminReports, updateAdminReport, listAdminOfficers, getAdminCategories, extractError } from '../adminApi'
import PageHeader  from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import Spinner     from '../components/Spinner'
import Alert       from '../components/Alert'
import EmptyState  from '../components/EmptyState'

const ACTIVE_STATUSES = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING']
const ALL_STATUSES    = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED','CLOSED']

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
}

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-GB')
}

export default function AdminCasesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [reports, setReports]           = useState([])
  const [totalPages, setTotalPages]     = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [officers, setOfficers]         = useState([])
  const [categories, setCategories]     = useState([])

  // Quick-assign modal
  const [assignTarget, setAssignTarget] = useState(null)
  const [assignOfficerId, setAssignOfficerId] = useState('')
  const [assignStatus, setAssignStatus]       = useState('')
  const [assignComment, setAssignComment]     = useState('')
  const [assigning, setAssigning]             = useState(false)
  const [assignErr, setAssignErr]             = useState('')
  const [assignOk, setAssignOk]               = useState('')

  const statusFilter   = searchParams.get('status') || ''
  const categoryFilter = searchParams.get('categoryId') || ''
  const page           = parseInt(searchParams.get('page') || '0', 10)

  useEffect(() => {
    getAdminCategories().then(r => setCategories(r.data)).catch(() => {})
    listAdminOfficers().then(r => setOfficers(r.data)).catch(() => {})
  }, [])

  const fetchCases = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, size: 20 }
    if (statusFilter)   params.status     = statusFilter
    if (categoryFilter) params.categoryId = categoryFilter
    listAdminReports(params)
      .then(r => {
        setReports(r.data.content || [])
        setTotalPages(r.data.totalPages || 0)
        setTotalElements(r.data.totalElements || 0)
      })
      .catch(() => setError('Failed to load cases.'))
      .finally(() => setLoading(false))
  }, [statusFilter, categoryFilter, page])

  useEffect(() => { fetchCases() }, [fetchCases])

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    value ? next.set(key, value) : next.delete(key)
    next.set('page', '0')
    setSearchParams(next)
  }

  const setPage = p => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(p))
    setSearchParams(next)
  }

  const openAssign = (report) => {
    setAssignTarget(report)
    setAssignOfficerId(report.assignedToId ? String(report.assignedToId) : '')
    setAssignStatus(report.status)
    setAssignComment('')
    setAssignErr('')
    setAssignOk('')
  }

  const handleAssign = async e => {
    e.preventDefault()
    setAssignErr(''); setAssignOk('')
    setAssigning(true)
    try {
      await updateAdminReport(assignTarget.caseReference, {
        status:       assignStatus,
        assignedToId: assignOfficerId ? Number(assignOfficerId) : undefined,
        comment:      assignComment.trim() || undefined,
      })
      setAssignOk('Case updated successfully.')
      fetchCases()
    } catch (err) {
      setAssignErr(extractError(err))
    } finally {
      setAssigning(false)
    }
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="📁"
        title="Case Management"
        subtitle={loading ? 'Loading…' : `${totalElements} case${totalElements !== 1 ? 's' : ''}`}
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={fetchCases}>↻ Refresh</button>
        }
      />

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {/* Filter bar */}
      <div className="adm-filter-bar">
        <select className="adm-input adm-input--sm" value={statusFilter}
          onChange={e => setParam('status', e.target.value)}>
          <option value="">All Statuses</option>
          {ALL_STATUSES.map(s => (
            <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
          ))}
        </select>
        <select className="adm-input adm-input--sm" value={categoryFilter}
          onChange={e => setParam('categoryId', e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setSearchParams({})}>
          Clear Filters
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : reports.length === 0 ? (
        <EmptyState icon="📁" title="No cases found" message="No cases match the current filters." />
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
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(r => (
                  <tr key={r.id}>
                    <td><span className="adm-case-ref">{r.caseReference}</span></td>
                    <td>{r.categoryLabel}</td>
                    <td><StatusBadge status={r.status} showIcon /></td>
                    <td>
                      {r.assignedToFullName
                        ? r.assignedToFullName
                        : <span className="adm-muted adm-unassigned">⚠ Unassigned</span>}
                    </td>
                    <td>{fmtDate(r.incidentDate)}</td>
                    <td>{fmtDate(r.createdAt)}</td>
                    <td>{fmtDate(r.updatedAt)}</td>
                    <td>
                      <div style={{ display:'flex', gap: 6 }}>
                        <Link to={`/admin/reports/${r.caseReference}`}
                          className="adm-btn adm-btn--ghost adm-btn--sm">View</Link>
                        <button className="adm-btn adm-btn--primary adm-btn--sm"
                          onClick={() => openAssign(r)}>
                          Assign / Update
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
              <button onClick={() => setPage(page - 1)} disabled={page === 0}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i)
                .filter(p => Math.abs(p - page) <= 2)
                .map(p => (
                  <button key={p} onClick={() => setPage(p)} className={p === page ? 'active' : ''}>
                    {p + 1}
                  </button>
                ))}
              <button onClick={() => setPage(page + 1)} disabled={page >= totalPages - 1}>›</button>
              <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
            </div>
          )}
        </>
      )}

      {/* ── Quick-assign modal ── */}
      {assignTarget && (
        <div className="adm-modal-backdrop" onClick={() => setAssignTarget(null)}>
          <div className="adm-modal" onClick={e => e.stopPropagation()}>
            <div className="adm-modal__header">
              <h3>Assign / Update Case</h3>
              <button className="adm-modal__close" onClick={() => setAssignTarget(null)}>✕</button>
            </div>
            <div className="adm-modal__body">
              <p className="adm-muted" style={{ marginBottom: 16 }}>
                Case: <strong className="adm-case-ref">{assignTarget.caseReference}</strong> ·{' '}
                {assignTarget.categoryLabel}
              </p>
              {assignErr && <Alert type="danger" onDismiss={() => setAssignErr('')}>{assignErr}</Alert>}
              {assignOk  && <Alert type="success">{assignOk}</Alert>}
              {!assignOk && (
                <form onSubmit={handleAssign} className="adm-form">
                  <div className="adm-form-group">
                    <label>Status <span className="adm-required">*</span></label>
                    <select className="adm-input" value={assignStatus}
                      onChange={e => setAssignStatus(e.target.value)}>
                      {ALL_STATUSES.map(s => (
                        <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div className="adm-form-group">
                    <label>Assign To Officer</label>
                    <select className="adm-input" value={assignOfficerId}
                      onChange={e => setAssignOfficerId(e.target.value)}>
                      <option value="">— Unassigned —</option>
                      {officers.map(o => (
                        <option key={o.id} value={o.id}>
                          {o.fullName} ({o.role.replace(/_/g,' ')})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="adm-form-group">
                    <label>Comment (optional)</label>
                    <input className="adm-input" value={assignComment}
                      onChange={e => setAssignComment(e.target.value)}
                      placeholder="Reason or notes…" maxLength={1000} />
                  </div>
                  <div style={{ display:'flex', gap: 10, justifyContent:'flex-end' }}>
                    <button type="button" className="adm-btn adm-btn--ghost"
                      onClick={() => setAssignTarget(null)}>Cancel</button>
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={assigning}>
                      {assigning ? '⏳ Saving…' : '✔ Save'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
