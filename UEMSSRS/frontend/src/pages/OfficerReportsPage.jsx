import React, { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listReports, getCategories } from '../api'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

const STATUSES = ['', 'SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'INVESTIGATING', 'RESOLVED', 'CLOSED']

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString()
}

export default function OfficerReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [reports, setReports] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState([])

  const status = searchParams.get('status') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const page = parseInt(searchParams.get('page') || '0', 10)

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data)).catch(() => {})
  }, [])

  const fetchReports = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, size: 20 }
    if (status) params.status = status
    if (categoryId) params.categoryId = categoryId
    listReports(params)
      .then((r) => {
        setReports(r.data.content || [])
        setTotalPages(r.data.totalPages || 0)
        setTotalElements(r.data.totalElements || 0)
      })
      .catch(() => setError('Failed to load reports.'))
      .finally(() => setLoading(false))
  }, [status, categoryId, page])

  useEffect(() => { fetchReports() }, [fetchReports])

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value); else next.delete(key)
    next.set('page', '0')
    setSearchParams(next)
  }

  const setPage = (p) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(p))
    setSearchParams(next)
  }

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* ── Header ── */}
      <div style={{
        background: 'var(--clr-primary-dark)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        borderLeft: '5px solid var(--clr-accent)',
        boxShadow: 'var(--shadow)',
      }}>
        <div>
          <h2 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: 2 }}>
            📂 Reports
          </h2>
          {!loading && (
            <p style={{ color: 'rgba(255,255,255,.6)', fontSize: 13 }}>
              {totalElements} report{totalElements !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Link to="/officer/dashboard" className="btn btn-secondary btn-sm">
          ← Dashboard
        </Link>
      </div>

      {/* ── Filters ── */}
      <div className="filter-bar">
        <select value={status} onChange={(e) => setParam('status', e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.filter(Boolean).map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        <select value={categoryId} onChange={(e) => setParam('categoryId', e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <button className="btn btn-secondary btn-sm" onClick={() => setSearchParams({})}>
          Clear Filters
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <span className="alert-icon">⚠️</span>
          <div>{error}</div>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No reports match your filters.</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Case Reference</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Incident Date</th>
                  <th>Assigned To</th>
                  <th>Submitted</th>
                  <th>Type</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--clr-primary)' }}>
                        {r.caseReference}
                      </span>
                    </td>
                    <td>{r.categoryLabel}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{fmtDate(r.incidentDate)}</td>
                    <td>{r.assignedToFullName || <span style={{ color: 'var(--clr-muted)' }}>Unassigned</span>}</td>
                    <td>{fmtDate(r.createdAt)}</td>
                    <td>
                      {r.anonymous
                        ? <span style={{ color: 'var(--clr-muted)', fontSize: 12 }}>Anonymous</span>
                        : <span style={{ fontSize: 12 }}>Identified</span>}
                    </td>
                    <td>
                      <Link
                        to={`/officer/reports/${r.caseReference}`}
                        className="btn btn-primary btn-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
              <button onClick={() => setPage(page - 1)} disabled={page === 0}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i)
                .filter((p) => Math.abs(p - page) <= 2)
                .map((p) => (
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
    </div>
  )
}
