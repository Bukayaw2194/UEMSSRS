import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminDashboard, listAdminReports } from '../adminApi'
import { useAuth } from '../../AuthContext'
import PageHeader from '../components/PageHeader'
import StatCard   from '../components/StatCard'
import Spinner    from '../components/Spinner'
import Alert      from '../components/Alert'
import { StatusBadge } from '../components/StatusBadge'

// Stat card configs — icon, label, stats key, color, link
const STAT_CARDS = [
  { key: 'totalReports', label: 'Total Reports',  icon: '📋', color: '#082B50', link: '/admin/reports' },
  { key: 'submitted',    label: 'Submitted',       icon: '📥', color: '#1e40af', link: '/admin/reports?status=SUBMITTED' },
  { key: 'underReview',  label: 'Under Review',    icon: '🔍', color: '#854d0e', link: '/admin/reports?status=UNDER_REVIEW' },
  { key: 'assigned',     label: 'Assigned Cases',  icon: '👤', color: '#6b21a8', link: '/admin/assignments' },
  { key: 'investigating',label: 'Investigating',   icon: '🔎', color: '#c2410c', link: '/admin/investigations' },
  { key: 'resolved',     label: 'Resolved',        icon: '✅', color: '#16a34a', link: '/admin/reports?status=RESOLVED' },
  { key: 'closed',       label: 'Closed',          icon: '🔒', color: '#475569', link: '/admin/reports?status=CLOSED' },
  { key: 'unassigned',   label: 'Unassigned',      icon: '⚠️', color: '#dc2626', link: '/admin/assignments' },
]

function Bar({ value, max, color }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="adm-bar">
      <div className="adm-bar__fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [stats,         setStats]         = useState(null)
  const [recentReports, setRecentReports] = useState([])
  const [loading,       setLoading]       = useState(true)
  const [recentLoading, setRecentLoading] = useState(true)
  const [error,         setError]         = useState('')

  useEffect(() => {
    getAdminDashboard()
      .then((r) => setStats(r.data))
      .catch(() => setError('Could not load dashboard data. Check your connection.'))
      .finally(() => setLoading(false))

    listAdminReports({ page: 0, size: 8 })
      .then((r) => setRecentReports(r.data.content || []))
      .catch(() => {})
      .finally(() => setRecentLoading(false))
  }, [])

  if (loading) return <Spinner />

  const maxCat      = stats?.byCategory ? Math.max(...Object.values(stats.byCategory), 1) : 1
  const activeCases = (stats?.underReview || 0) + (stats?.assigned || 0) + (stats?.investigating || 0)
  const total       = stats?.totalReports || 0

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="⊞"
        title="Dashboard Overview"
        subtitle={`${greeting()}, ${user?.fullName || user?.username}`}
        action={
          <Link to="/admin/reports" className="adm-btn adm-btn--accent">
            View All Reports →
          </Link>
        }
      />

      {error && <Alert type="danger" onDismiss={() => setError('')}>{error}</Alert>}

      {/* ── Hero stats ── */}
      <div className="adm-stats-primary">
        <div className="adm-stat-hero">
          <div className="adm-stat-hero__icon">📋</div>
          <div className="adm-stat-hero__value">{total.toLocaleString()}</div>
          <div className="adm-stat-hero__label">Total Reports Received</div>
        </div>
        <div className="adm-stat-hero adm-stat-hero--amber">
          <div className="adm-stat-hero__icon">📂</div>
          <div className="adm-stat-hero__value">{activeCases}</div>
          <div className="adm-stat-hero__label">Active Cases</div>
        </div>
        <div className="adm-stat-hero adm-stat-hero--green">
          <div className="adm-stat-hero__icon">✅</div>
          <div className="adm-stat-hero__value">{stats?.resolved ?? 0}</div>
          <div className="adm-stat-hero__label">Resolved</div>
        </div>
        <div className="adm-stat-hero adm-stat-hero--red">
          <div className="adm-stat-hero__icon">⚠️</div>
          <div className="adm-stat-hero__value">{stats?.unassigned ?? 0}</div>
          <div className="adm-stat-hero__label">Awaiting Assignment</div>
        </div>
      </div>

      {/* ── Status breakdown cards ── */}
      <div className="adm-section">
        <h2 className="adm-section__title">Status Breakdown</h2>
        <div className="adm-stats-grid">
          {STAT_CARDS.map(({ key, label, icon, color, link }) => (
            <StatCard
              key={key}
              icon={icon}
              value={stats?.[key] ?? 0}
              label={label}
              accent={color}
              linkTo={link}
            />
          ))}
        </div>
      </div>

      {/* ── Charts + pending actions ── */}
      {stats && (
        <div className="adm-two-col">
          {/* Category bar chart */}
          <div className="adm-card">
            <div className="adm-card__header">
              <h3>📊 Reports by Category</h3>
            </div>
            {stats.byCategory && Object.keys(stats.byCategory).length > 0 ? (
              <div className="adm-chart-bars">
                {Object.entries(stats.byCategory)
                  .sort(([, a], [, b]) => b - a)
                  .map(([cat, count]) => (
                    <div key={cat} className="adm-chart-bar-row">
                      <span className="adm-chart-bar-label" title={cat}>{cat}</span>
                      <Bar value={count} max={maxCat} color="#082B50" />
                      <span className="adm-chart-bar-val">{count}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="adm-muted" style={{ padding: 24 }}>No category data yet.</p>
            )}
          </div>

          {/* Status distribution */}
          <div className="adm-card">
            <div className="adm-card__header">
              <h3>🥧 Status Distribution</h3>
            </div>
            <div className="adm-donut-legend">
              {STAT_CARDS.filter((s) => s.key !== 'totalReports').map(({ key, label, color }) => {
                const val = stats?.[key] ?? 0
                const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0'
                return (
                  <div key={key} className="adm-donut-legend__row">
                    <span className="adm-donut-legend__dot" style={{ background: color }} />
                    <span className="adm-donut-legend__label">{label}</span>
                    <span className="adm-donut-legend__count">{val}</span>
                    <span className="adm-donut-legend__pct">{pct}%</span>
                    <div className="adm-donut-legend__bar">
                      <div style={{ width: `${pct}%`, background: color, height: '100%', borderRadius: 2 }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Recent reports ── */}
      <div className="adm-section">
        <h2 className="adm-section__title">Recent Reports</h2>
        {recentLoading ? (
          <Spinner />
        ) : recentReports.length === 0 ? (
          <div className="adm-empty" style={{ padding: '32px 24px' }}>
            <div className="adm-empty__icon" style={{ fontSize: 36 }}>📭</div>
            <p className="adm-empty__msg">No reports submitted yet.</p>
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Case Reference</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Type</th>
                  <th>Assigned To</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentReports.map((r) => (
                  <tr key={r.id}>
                    <td><span className="adm-case-ref">{r.caseReference}</span></td>
                    <td style={{ fontSize: 13 }}>{r.categoryLabel}</td>
                    <td><StatusBadge status={r.status} showIcon /></td>
                    <td>
                      <span className={`adm-badge ${r.anonymous ? 'adm-badge--anon' : 'adm-badge--identified'}`}>
                        {r.anonymous ? 'Anonymous' : 'Identified'}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>
                      {r.assignedToFullName || <span className="adm-muted adm-unassigned">Unassigned</span>}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>{fmtDate(r.createdAt)}</td>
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
        )}
        {recentReports.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <Link to="/admin/reports" className="adm-btn adm-btn--ghost">
              View All Reports →
            </Link>
          </div>
        )}
      </div>

      {/* ── Pending actions ── */}
      {stats && (stats.submitted > 0 || stats.unassigned > 0 || stats.investigating > 0) && (
        <div className="adm-section">
          <h2 className="adm-section__title">Pending Actions</h2>
          <div className="adm-quick-grid">
            {stats.submitted > 0 && (
              <Link to="/admin/reports?status=SUBMITTED" className="adm-quick-card">
                <div className="adm-quick-card__icon">🆕</div>
                <div>
                  <strong>New Reports</strong>
                  <p>Awaiting intake review</p>
                </div>
                <span className="adm-quick-card__count">{stats.submitted}</span>
              </Link>
            )}
            {stats.unassigned > 0 && (
              <Link to="/admin/assignments" className="adm-quick-card">
                <div className="adm-quick-card__icon">⚠️</div>
                <div>
                  <strong>Unassigned Cases</strong>
                  <p>Need an investigator assigned</p>
                </div>
                <span className="adm-quick-card__count" style={{ background: '#dc2626' }}>{stats.unassigned}</span>
              </Link>
            )}
            {stats.investigating > 0 && (
              <Link to="/admin/investigations" className="adm-quick-card">
                <div className="adm-quick-card__icon">🔎</div>
                <div>
                  <strong>Under Investigation</strong>
                  <p>Active investigations in progress</p>
                </div>
                <span className="adm-quick-card__count">{stats.investigating}</span>
              </Link>
            )}
            {stats.assigned > 0 && (
              <Link to="/admin/decisions" className="adm-quick-card">
                <div className="adm-quick-card__icon">⚖️</div>
                <div>
                  <strong>Awaiting Decision</strong>
                  <p>Cases ready for resolution</p>
                </div>
                <span className="adm-quick-card__count">{stats.assigned}</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ── Quick actions ── */}
      <div className="adm-section">
        <h2 className="adm-section__title">Quick Actions</h2>
        <div className="adm-quick-grid">
          <Link to="/admin/reports" className="adm-quick-card">
            <div className="adm-quick-card__icon">📋</div>
            <div><strong>All Reports</strong><p>View and manage all reports</p></div>
            <span className="adm-quick-card__count">{total}</span>
          </Link>
          <Link to="/admin/cases" className="adm-quick-card">
            <div className="adm-quick-card__icon">📁</div>
            <div><strong>Case Management</strong><p>Manage safeguarding cases</p></div>
            <span className="adm-quick-card__count">→</span>
          </Link>
          <Link to="/admin/users" className="adm-quick-card">
            <div className="adm-quick-card__icon">👥</div>
            <div><strong>User Management</strong><p>Manage staff accounts</p></div>
            <span className="adm-quick-card__count">→</span>
          </Link>
          <Link to="/admin/audit" className="adm-quick-card">
            <div className="adm-quick-card__icon">📜</div>
            <div><strong>Audit Logs</strong><p>Review system activity</p></div>
            <span className="adm-quick-card__count">→</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
