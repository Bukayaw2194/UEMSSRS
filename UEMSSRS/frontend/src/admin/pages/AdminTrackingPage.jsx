import React, { useState } from 'react'
import { listAdminReports, getAdminCategories } from '../adminApi'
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

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const STATUS_STEPS = ['SUBMITTED','UNDER_REVIEW','ASSIGNED','INVESTIGATING','RESOLVED','CLOSED']

function StatusTimeline({ status }) {
  const idx = STATUS_STEPS.indexOf(status)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginTop: 8 }}>
      {STATUS_STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
            <div style={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: i <= idx ? 'var(--adm-navy)' : 'var(--adm-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: i === idx ? '3px solid var(--adm-yellow)' : '2px solid transparent',
              transition: 'background .2s',
              zIndex: 1,
            }}>
              {i < idx && <span style={{ color: '#fff', fontSize: 10 }}>✓</span>}
              {i === idx && <span style={{ width: 8, height: 8, background: 'var(--adm-yellow)', borderRadius: '50%', display: 'block' }} />}
            </div>
            <span style={{ fontSize: 9, color: i <= idx ? 'var(--adm-navy)' : 'var(--adm-text-muted)', fontWeight: i === idx ? 700 : 500, marginTop: 3, textAlign: 'center', lineHeight: 1.2 }}>
              {s.replace(/_/g,' ')}
            </span>
          </div>
          {i < STATUS_STEPS.length - 1 && (
            <div style={{ flex: 2, height: 2, background: i < idx ? 'var(--adm-navy)' : 'var(--adm-border)', margin: '0 0 20px' }} />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

export default function AdminTrackingPage() {
  const [reports,  setReports]  = useState([])
  const [loading,  setLoading]  = useState(false)
  const [searched, setSearched] = useState(false)
  const [error,    setError]    = useState('')

  const [statusFilter,   setStatusFilter]   = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [searchText,     setSearchText]     = useState('')
  const [categories,     setCategories]     = useState([])
  const [catLoaded,      setCatLoaded]      = useState(false)

  const loadCategories = () => {
    if (catLoaded) return
    getAdminCategories().then((r) => { setCategories(r.data); setCatLoaded(true) }).catch(() => {})
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const params = { page: 0, size: 100 }
    if (statusFilter)   params.status     = statusFilter
    if (categoryFilter) params.categoryId = categoryFilter
    listAdminReports(params)
      .then((r) => {
        let results = r.data.content || []
        if (searchText.trim()) {
          const q = searchText.trim().toLowerCase()
          results = results.filter((rep) =>
            rep.caseReference?.toLowerCase().includes(q) ||
            rep.categoryLabel?.toLowerCase().includes(q)
          )
        }
        setReports(results)
        setSearched(true)
      })
      .catch(() => setError('Search failed. Please try again.'))
      .finally(() => setLoading(false))
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="📡"
        title="Report Tracking"
        subtitle="Track and monitor report progress across all stages"
      />

      {/* Search bar */}
      <div className="adm-card adm-card--section">
        <div className="adm-card__header"><h3>🔍 Search Reports</h3></div>
        <div className="adm-card__body">
          <form onSubmit={handleSearch} className="adm-form">
            <div className="adm-form-row">
              <div className="adm-form-group">
                <label>Case Reference or Keyword</label>
                <input
                  className="adm-input"
                  placeholder="e.g. BHR-2024-001 or search by keyword…"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
              <div className="adm-form-group">
                <label>Status</label>
                <select
                  className="adm-input"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {STATUS_STEPS.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div className="adm-form-group">
                <label>Category</label>
                <select
                  className="adm-input"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  onFocus={loadCategories}
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={loading}>
                {loading ? '⏳ Searching…' : '🔍 Search'}
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                onClick={() => { setSearchText(''); setStatusFilter(''); setCategoryFilter(''); setReports([]); setSearched(false) }}
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {loading ? (
        <Spinner />
      ) : !searched ? (
        <div className="adm-empty" style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}>
          <div className="adm-empty__icon">📡</div>
          <p className="adm-empty__msg">Use the search above to find and track specific reports.</p>
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon="📭"
          title="No reports found"
          message="No reports match your search criteria."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--adm-text-muted)', marginBottom: 4 }}>
            {reports.length} report{reports.length !== 1 ? 's' : ''} found
          </div>
          {reports.map((r) => (
            <div key={r.id} className="adm-card adm-card--section">
              <div className="adm-card__header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <span className="adm-case-ref">{r.caseReference}</span>
                  <StatusBadge status={r.status} showIcon />
                  <span style={{ fontSize: 13, color: 'var(--adm-text-muted)' }}>{r.categoryLabel}</span>
                  <span className={`adm-badge ${r.anonymous ? 'adm-badge--anon' : 'adm-badge--identified'}`}>
                    {r.anonymous ? 'Anonymous' : 'Identified'}
                  </span>
                </div>
                <Link
                  to={`/admin/reports/${r.caseReference}`}
                  className="adm-btn adm-btn--primary adm-btn--sm"
                >
                  Open →
                </Link>
              </div>
              <div style={{ padding: '14px 20px 16px' }}>
                <StatusTimeline status={r.status} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 16 }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 2 }}>
                      Incident Date
                    </div>
                    <div style={{ fontSize: 13 }}>{fmtDate(r.incidentDate)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 2 }}>
                      Submitted
                    </div>
                    <div style={{ fontSize: 13 }}>{fmt(r.createdAt)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 2 }}>
                      Last Updated
                    </div>
                    <div style={{ fontSize: 13 }}>{fmt(r.updatedAt)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 2 }}>
                      Assigned To
                    </div>
                    <div style={{ fontSize: 13 }}>
                      {r.assignedToFullName || <span className="adm-muted" style={{ fontStyle: 'italic' }}>Unassigned</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
