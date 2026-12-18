import React, { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import bduLogo from '../../assets/bdu-logo.svg'
import { useAuth } from '../../AuthContext'

// Role-based navigation configuration
const NAV_CONFIG = [
  {
    section: 'OVERVIEW',
    items: [
      { to: '/admin/dashboard', icon: '⊞', label: 'Dashboard', roles: 'ALL' },
    ],
  },
  {
    section: 'REPORT MANAGEMENT',
    items: [
      { to: '/admin/reports',           icon: '📋', label: 'All Reports',      roles: ['INTAKE_OFFICER','CASE_MANAGER','INVESTIGATOR','DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','AUDITOR','ADMIN','OFFICER','SENIOR_OFFICER'] },
      { to: '/admin/reports?status=SUBMITTED',    icon: '🆕', label: 'New Reports',     roles: ['INTAKE_OFFICER','CASE_MANAGER','SYSTEM_ADMINISTRATOR','ADMIN','OFFICER','SENIOR_OFFICER'] },
      { to: '/admin/reports?status=UNDER_REVIEW', icon: '🔍', label: 'Under Review',    roles: ['INTAKE_OFFICER','CASE_MANAGER','SYSTEM_ADMINISTRATOR','ADMIN','OFFICER','SENIOR_OFFICER'] },
      { to: '/admin/tracking',          icon: '📡', label: 'Report Tracking',  roles: ['INTAKE_OFFICER','CASE_MANAGER','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER'] },
    ],
  },
  {
    section: 'CASE MANAGEMENT',
    items: [
      { to: '/admin/cases',          icon: '📁', label: 'All Cases',           roles: ['CASE_MANAGER','INVESTIGATOR','DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER'] },
      { to: '/admin/assignments',    icon: '👤', label: 'Case Assignments',    roles: ['CASE_MANAGER','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER'] },
      { to: '/admin/investigations', icon: '🔎', label: 'Investigations',      roles: ['INVESTIGATOR','CASE_MANAGER','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER'] },
      { to: '/admin/evidence',       icon: '🔒', label: 'Evidence Management', roles: ['INVESTIGATOR','CASE_MANAGER','DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER'] },
      { to: '/admin/decisions',      icon: '⚖️', label: 'Decisions & Resolutions', roles: ['DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','ADMIN'] },
    ],
  },
  {
    section: 'SYSTEM MANAGEMENT',
    items: [
      { to: '/admin/users',         icon: '👥', label: 'User Management',   roles: ['SYSTEM_ADMINISTRATOR','ADMIN'] },
      { to: '/admin/roles',         icon: '🛡️', label: 'Role Management',   roles: ['SYSTEM_ADMINISTRATOR','ADMIN'] },
      { to: '/admin/notifications', icon: '🔔', label: 'Notifications',     roles: 'ALL' },
      { to: '/admin/audit',         icon: '📜', label: 'Audit Logs',        roles: ['AUDITOR','SYSTEM_ADMINISTRATOR','ADMIN','SENIOR_OFFICER'] },
    ],
  },
  {
    section: 'ACCOUNT',
    items: [
      { to: '/admin/profile',  icon: '👤', label: 'My Profile',       roles: 'ALL' },
      { to: '/admin/settings', icon: '⚙️', label: 'Account Settings', roles: 'ALL' },
    ],
  },
]

function canSeeItem(roles, userRole) {
  if (roles === 'ALL') return true
  if (!userRole) return false
  return roles.includes(userRole)
}

export default function AdminSidebar({ open, collapsed, onClose, onToggleCollapse }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [confirmSignOut, setConfirmSignOut] = useState(false)

  const userRole = user?.role || ''

  // Helper function to check if a nav item is active
  const isNavItemActive = (navTo) => {
    const currentPath = location.pathname + location.search
    const navPath = navTo
    
    // Exact match including query parameters
    if (currentPath === navPath) return true
    
    // If nav item has no query params, only match if current path also has no query params
    if (!navPath.includes('?') && location.pathname === navPath && !location.search) {
      return true
    }
    
    return false
  }

  const handleSignOut = () => {
    if (confirmSignOut) {
      signOut()
      navigate('/officer/login', { replace: true })
    } else {
      setConfirmSignOut(true)
      setTimeout(() => setConfirmSignOut(false), 3000)
    }
  }

  return (
    <>
      {open && (
        <div
          className="adm-sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`adm-sidebar${open ? ' adm-sidebar--open' : ''}${collapsed ? ' collapsed' : ''}`}
        aria-label="Admin navigation"
      >
        {/* Collapse toggle (desktop) */}
        <button
          className="adm-sidebar__collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '›' : '‹'}
        </button>

        {/* Brand */}
        <div className="adm-sidebar__brand">
          <img src={bduLogo} alt="BDU" className="adm-sidebar__logo" />
          <div className="adm-sidebar__brand-text">
            <span className="adm-sidebar__brand-name">UEMSSRS</span>
            <span className="adm-sidebar__brand-sub">Bahir Dar University</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="adm-sidebar__nav" aria-label="Main navigation">
          {NAV_CONFIG.map((group) => {
            const visibleItems = group.items.filter((item) =>
              canSeeItem(item.roles, userRole)
            )
            if (visibleItems.length === 0) return null

            return (
              <div key={group.section} className="adm-sidebar__group">
                <span className="adm-sidebar__group-label">{group.section}</span>
                <ul role="list">
                  {visibleItems.map(({ to, icon, label }) => (
                    <li key={to + label}>
                      <NavLink
                        to={to}
                        className={() =>
                          `adm-sidebar__link${isNavItemActive(to) ? ' adm-sidebar__link--active' : ''}`
                        }
                        onClick={onClose}
                        title={collapsed ? label : undefined}
                      >
                        <span className="adm-sidebar__icon" aria-hidden="true">
                          {icon}
                        </span>
                        <span className="adm-sidebar__link-text">{label}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="adm-sidebar__footer">
          <button
            className="adm-sidebar__signout"
            onClick={handleSignOut}
            title={collapsed ? (confirmSignOut ? 'Click again to confirm' : 'Sign Out') : undefined}
          >
            <span aria-hidden="true">🚪</span>
            <span className="adm-sidebar__link-text">
              {confirmSignOut ? 'Confirm Sign Out?' : 'Sign Out'}
            </span>
          </button>
          <div className="adm-sidebar__version">UEMSSRS v1.0 — BDU</div>
        </div>
      </aside>
    </>
  )
}
