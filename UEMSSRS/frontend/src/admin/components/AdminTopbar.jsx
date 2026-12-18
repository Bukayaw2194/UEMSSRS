import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../AuthContext'

const PAGE_META = {
  '/admin/dashboard':    { title: 'Dashboard',             crumbs: [] },
  '/admin/reports':      { title: 'All Reports',           crumbs: ['Report Management'] },
  '/admin/tracking':     { title: 'Report Tracking',       crumbs: ['Report Management'] },
  '/admin/cases':        { title: 'All Cases',             crumbs: ['Case Management'] },
  '/admin/assignments':  { title: 'Case Assignments',      crumbs: ['Case Management'] },
  '/admin/investigations':{ title: 'Investigations',       crumbs: ['Case Management'] },
  '/admin/evidence':     { title: 'Evidence Management',   crumbs: ['Case Management'] },
  '/admin/decisions':    { title: 'Decisions & Resolutions', crumbs: ['Case Management'] },
  '/admin/users':        { title: 'User Management',       crumbs: ['System Management'] },
  '/admin/roles':        { title: 'Role Management',       crumbs: ['System Management'] },
  '/admin/notifications':{ title: 'Notifications',         crumbs: ['System Management'] },
  '/admin/audit':        { title: 'Audit Logs',            crumbs: ['System Management'] },
  '/admin/profile':      { title: 'My Profile',            crumbs: ['Account'] },
  '/admin/settings':     { title: 'Account Settings',      crumbs: ['Account'] },
}

function getPageMeta(pathname) {
  // Exact match first
  if (PAGE_META[pathname]) return PAGE_META[pathname]
  // Prefix match (e.g. /admin/reports/BHR-2024-001)
  for (const [key, val] of Object.entries(PAGE_META)) {
    if (pathname.startsWith(key + '/')) return { ...val, title: val.title + ' Detail' }
  }
  return { title: 'Dashboard', crumbs: [] }
}

// Fake unread count — in production this would come from a notification context
function useUnreadCount() {
  const [count] = useState(0)
  return count
}

export default function AdminTopbar({ onMenuToggle }) {
  const { user, signOut } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const profileRef = useRef(null)
  const notifRef = useRef(null)
  const unreadCount = useUnreadCount()

  const meta = getPageMeta(pathname)

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const initials = (user?.fullName || user?.username || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const roleLabel = (user?.role || '').replace(/_/g, ' ')

  const handleSignOut = () => {
    signOut()
    navigate('/officer/login', { replace: true })
  }

  return (
    <header className="adm-topbar" role="banner">
      <div className="adm-topbar__left">
        {/* Hamburger */}
        <button
          className="adm-topbar__menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <span className="adm-topbar__hamburger" />
        </button>

        {/* Page title + breadcrumb */}
        <div>
          <div className="adm-topbar__page-title">{meta.title}</div>
          <nav className="adm-topbar__breadcrumb" aria-label="Breadcrumb">
            <Link to="/admin/dashboard" className="adm-topbar__breadcrumb-home">
              Home
            </Link>
            {meta.crumbs.map((c, i) => (
              <span key={i}>
                <span className="adm-topbar__breadcrumb-sep">/</span>
                <span className="adm-topbar__breadcrumb-item">{c}</span>
              </span>
            ))}
            {meta.crumbs.length > 0 && (
              <span>
                <span className="adm-topbar__breadcrumb-sep">/</span>
                <span className="adm-topbar__breadcrumb-item" style={{ color: 'var(--adm-navy)' }}>
                  {meta.title}
                </span>
              </span>
            )}
          </nav>
        </div>
      </div>

      <div className="adm-topbar__right">
        {/* Notification Bell */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            className="adm-notif-btn"
            onClick={() => { setNotifOpen((o) => !o); setProfileOpen(false) }}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
            title="Notifications"
          >
            🔔
            {unreadCount > 0 && (
              <span className="adm-notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="adm-notif-dropdown">
              <div className="adm-notif-dropdown__header">
                <h4>Notifications</h4>
                <Link
                  to="/admin/notifications"
                  className="adm-btn adm-btn--accent adm-btn--sm"
                  onClick={() => setNotifOpen(false)}
                  style={{ fontSize: 11 }}
                >
                  View All
                </Link>
              </div>
              <div className="adm-notif-dropdown__list">
                <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--adm-text-muted)' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                  <p style={{ fontSize: 13 }}>No new notifications</p>
                </div>
              </div>
              <div className="adm-notif-dropdown__footer">
                <Link
                  to="/admin/notifications"
                  style={{ fontSize: 13, color: 'var(--adm-navy)', fontWeight: 600 }}
                  onClick={() => setNotifOpen(false)}
                >
                  View all notifications →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile chip */}
        <div
          className="adm-topbar__user"
          onClick={() => { setProfileOpen((o) => !o); setNotifOpen(false) }}
          ref={profileRef}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setProfileOpen((o) => !o) }}
          aria-haspopup="true"
          aria-expanded={profileOpen}
        >
          <div className="adm-topbar__user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="adm-topbar__user-info">
            <span className="adm-topbar__user-name">
              {user?.fullName || user?.username}
            </span>
            <span className="adm-topbar__user-badge">{roleLabel}</span>
          </div>
          <span style={{ fontSize: 10, color: 'var(--adm-text-muted)', marginLeft: 2 }}>
            {profileOpen ? '▲' : '▼'}
          </span>

          {profileOpen && (
            <div className="adm-topbar__dropdown" role="menu">
              <div style={{
                padding: '14px 16px',
                borderBottom: '1px solid var(--adm-border)',
                background: 'var(--adm-navy-light)',
              }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--adm-navy)' }}>
                  {user?.fullName || user?.username}
                </div>
                <div style={{ fontSize: 12, color: 'var(--adm-text-muted)', marginTop: 2 }}>
                  {roleLabel}
                </div>
              </div>
              <Link
                to="/admin/profile"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                <span>👤</span> My Profile
              </Link>
              <Link
                to="/admin/settings"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                <span>⚙️</span> Account Settings
              </Link>
              <Link
                to="/admin/notifications"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                <span>🔔</span> Notifications
              </Link>
              <button
                className="signout"
                role="menuitem"
                onClick={handleSignOut}
              >
                <span>🚪</span> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
