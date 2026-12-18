import React from 'react'
import { NavLink } from 'react-router-dom'
import bduLogo from '../../assets/bdu-logo.svg'

const NAV = [
  { to: '/reporter/dashboard',  icon: '🏠', label: 'Overview'        },
  { to: '/reporter/submit',     icon: '📋', label: 'Submit Report'   },
  { to: '/reporter/my-reports', icon: '📁', label: 'My Reports'      },
  { to: '/reporter/track',      icon: '🔍', label: 'Track Report'    },
  { to: '/reporter/notifications', icon: '🔔', label: 'Notifications' },
  { to: '/reporter/profile',    icon: '👤', label: 'Profile'         },
  { to: '/reporter/privacy',    icon: '🔒', label: 'Privacy & Security' },
]

export default function ReporterSidebar({ open, onClose }) {
  return (
    <>
      {/* Overlay (mobile) */}
      {open && (
        <div
          className="rd-sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`rd-sidebar ${open ? 'rd-sidebar--open' : ''}`} aria-label="Reporter navigation">
        <div className="rd-sidebar__brand">
          <img src={bduLogo} alt="Bahir Dar University" className="rd-sidebar__logo" />
          <div className="rd-sidebar__brand-text">
            <span className="rd-sidebar__brand-name">UEMSSRS</span>
            <span className="rd-sidebar__brand-sub">Reporter Portal</span>
          </div>
        </div>

        <nav className="rd-sidebar__nav">
          <ul>
            {NAV.map(({ to, icon, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `rd-sidebar__link ${isActive ? 'rd-sidebar__link--active' : ''}`
                  }
                  onClick={onClose}
                >
                  <span className="rd-sidebar__icon" aria-hidden="true">{icon}</span>
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="rd-sidebar__footer">
          <div className="rd-sidebar__privacy-note">
            <span>🔒</span>
            <span>Your reports are confidential and secure</span>
          </div>
        </div>
      </aside>
    </>
  )
}
