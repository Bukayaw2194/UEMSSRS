import React, { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listAdminReports, getAdminCategories } from '../adminApi'
import PageHeader  from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import Spinner     from '../components/Spinner'
import Alert       from '../components/Alert'
import EmptyState  from '../components/EmptyState'

const STATUSES = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED','CLOSED']

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AdminReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [reports,       setReports]       = useState([])
  const [totalPages,    setTotalPages]    = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState('')
  const [categories,    setCategories]    = useState([])
  const [searchInput,   setSearchInput]   = useState('')

  const status     = searchParams.get('status') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const page       = parseInt(searchParams.get('page') || '0', 10)

  useEffect(() => {
    getAdminCategories().then((r) => setCategories(r.data)).catch(() => {})
  }, [])

  const fetchReports = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, size: 20 }
    if (status)     params.status     = status
    if (categoryId) params.categoryId = categoryId
    listAdminReports(params)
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
    value ? next.set(key, value) : next.delete(key)
    next.set('page', '0')
    setSearchParams(next)
  }

  const setPage = (p) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(p))
    setSearchParams(next)
  }

  // Client-side search filter
  const filtered = searchInput.trim()
    ? reports.filter((r) => {
        const q = searchInput.trim().toLowerCase()
        return (
          r.caseReference?.toLowerCase().includes(q) ||
          r.categoryLabel?.toLowerCase().includes(q) ||
          (r.assignedToFullName || '').toLowerCase().includes(q)
        )
      })
    : reports

  const hasFilters = status || categoryId

  return (
    <div className="adm-page">
      <PageHeader
        icon="📋"
        title="Report Management"
        subtitle={
          loading
            ? 'Loading…'
            : `${totalElements} report${totalElements !== 1 ? 's' : ''} total`
        }
        action={
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={fetchReports}>
            ↻ Refresh
          </button>
        }
      />

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {/* Filter + Search bar */}
      <div className="adm-filter-bar">
        <input
          className="adm-input adm-input--sm"
          placeholder="Search reference, category, officer…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{ minWidth: 220 }}
        />
        <select
          className="adm-input adm-input--sm"
          value={status}
          onChange={(e) => setParam('status', e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <select
          className="adm-input adm-input--sm"
          value={categoryId}
          onChange={(e) => setParam('categoryId', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <button
          className="adm-btn adm-btn--ghost adm-btn--sm"
          onClick={() => { setSearchParams({}); setSearchInput('') }}
        >
          Clear Filters
        </button>
        {(hasFilters || searchInput) && (
          <span className="adm-filter-active-hint">
            {[
              status && status.replace(/_/g, ' '),
              categoryId && categories.find((c) => String(c.id) === categoryId)?.label,
              searchInput && `"${searchInput}"`,
            ].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📭"
          title="No reports found"
          message="No reports match the current filters."
          action={
            (hasFilters || searchInput) && (
              <button
                className="adm-btn adm-btn--ghost"
                onClick={() => { setSearchParams({}); setSearchInput('') }}
              >
                Clear Filters
              </button>
            )
          }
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
                  <th>Incident Date</th>
                  <th>Assigned To</th>
                  <th>Submitted</th>
                  <th>Type</th>
                  <th>Last Updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="adm-case-ref">{r.caseReference}</span>
                    </td>
                    <td style={{ fontSize: 13 }}>{r.categoryLabel}</td>
                    <td><StatusBadge status={r.status} showIcon /></td>
                    <td style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>{fmtDate(r.incidentDate)}</td>
                    <td style={{ fontSize: 13 }}>
                      {r.assignedToFullName || (
                        <span className="adm-muted adm-unassigned">⚠ Unassigned</span>
                      )}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>{fmtDate(r.createdAt)}</td>
                    <td>
                      <span className={`adm-badge ${r.anonymous ? 'adm-badge--anon' : 'adm-badge--identified'}`}>
                        {r.anonymous ? 'Anonymous' : 'Identified'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>{fmtDate(r.updatedAt)}</td>
                    <td>
                      <Link
                        to={`/admin/reports/${r.caseReference}`}
                        className="adm-btn adm-btn--primary adm-btn--sm"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Results summary */}
          {searchInput && filtered.length !== reports.length && (
            <div style={{ fontSize: 12, color: 'var(--adm-text-muted)', padding: '8px 4px' }}>
              Showing {filtered.length} of {reports.length} loaded reports matching "{searchInput}"
            </div>
          )}

          {totalPages > 1 && (
            <div className="adm-pagination">
              <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
              <button onClick={() => setPage(page - 1)} disabled={page === 0}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i)
                .filter((p) => Math.abs(p - page) <= 2)
                .map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={p === page ? 'active' : ''}
                  >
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
