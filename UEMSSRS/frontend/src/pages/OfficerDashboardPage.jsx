import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDashboard } from '../api'
import { useAuth } from '../AuthContext'
import Spinner from '../components/Spinner'

const STATUS_CONFIGS = [
  { key: 'submitted',     label: 'Submitted',     color: '#1e40af' },
  { key: 'underReview',   label: 'Under Review',  color: '#854d0e' },
  { key: 'assigned',      label: 'Assigned',      color: '#6b21a8' },
  { key: 'investigating', label: 'Investigating', color: '#9a3412' },
  { key: 'resolved',      label: 'Resolved',      color: '#15803d' },
  { key: 'closed',        label: 'Closed',        color: '#475569' },
  { key: 'unassigned',    label: 'Unassigned',    color: '#dc2626' },
]

export default function OfficerDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboard()
      .then((r) => setStats(r.data))
      .catch(() => setError('Could not load dashboard data.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* ── Page header ── */}
      <div style={{
        background: 'var(--clr-primary-dark)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px 28px',
        marginBottom: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        borderLeft: '5px solid var(--clr-accent)',
        boxShadow: 'var(--shadow)',
      }}>
        <div>
          <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 700, marginBottom: 4 }}>
            📊 Dashboard
          </h2>
          <p style={{ color: 'rgba(255,255,255,.65)', fontSize: 14 }}>
            Welcome back, <strong style={{ color: 'var(--clr-accent)' }}>{user?.fullName || user?.username}</strong>
          </p>
        </div>
        <Link to="/officer/reports" className="btn btn-accent">
          View All Reports →
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">
          <span className="alert-icon">⚠️</span>
          <div>{error}</div>
        </div>
      )}

      {stats && (
        <>
          {/* ── Stats ── */}
          <div className="stats-grid">
            <div className="stat-card" style={{ borderTop: '4px solid var(--clr-accent)' }}>
              <div className="stat-value" style={{ color: 'var(--clr-primary-dark)' }}>
                {stats.totalReports}
              </div>
              <div className="stat-label">Total Reports</div>
            </div>
            {STATUS_CONFIGS.map(({ key, label, color }) => (
              <div key={key} className="stat-card" style={{ borderTop: `4px solid ${color}` }}>
                <div className="stat-value" style={{ color }}>{stats[key] ?? 0}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>

          {/* ── By category ── */}
          {stats.byCategory && Object.keys(stats.byCategory).length > 0 && (
            <div className="detail-section">
              <h3>📂 Reports by Category</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                {Object.entries(stats.byCategory)
                  .sort(([, a], [, b]) => b - a)
                  .map(([cat, count]) => (
                    <div key={cat} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      background: 'var(--clr-surface-warm)',
                      borderRadius: 'var(--radius)',
                      border: '1px solid var(--clr-border)',
                    }}>
                      <span style={{ fontSize: 14 }}>{cat}</span>
                      <strong style={{ color: 'var(--clr-primary)' }}>{count}</strong>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ── Quick action cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 8 }}>
            <Link to="/officer/reports?status=SUBMITTED" className="card" style={{ textDecoration: 'none' }}>
              <div className="card-icon">🆕</div>
              <h2>New Reports</h2>
              <p>Review recently submitted reports awaiting triage.</p>
              <span className="btn btn-primary btn-sm">Review ({stats.submitted})</span>
            </Link>
            <Link to="/officer/reports?status=INVESTIGATING" className="card" style={{ textDecoration: 'none' }}>
              <div className="card-icon">🔎</div>
              <h2>Investigations</h2>
              <p>Reports currently under active investigation.</p>
              <span className="btn btn-secondary btn-sm">View ({stats.investigating})</span>
            </Link>
            <Link to="/officer/reports?status=RESOLVED" className="card" style={{ textDecoration: 'none' }}>
              <div className="card-icon">✅</div>
              <h2>Resolved</h2>
              <p>Reports that have been resolved and are pending closure.</p>
              <span className="btn btn-secondary btn-sm">View ({stats.resolved})</span>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
