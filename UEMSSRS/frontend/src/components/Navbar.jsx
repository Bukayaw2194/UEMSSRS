import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import bduLogo from '../assets/bdu-logo.svg'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSignOut = () => {
    signOut()
    setMenuOpen(false)
    navigate('/')
  }

  const close = () => setMenuOpen(false)

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={close}>
          <img src={bduLogo} alt="Bahir Dar University logo" />
          <div className="navbar-brand-text">
            <span className="brand-name">BDU · UEMSSRS</span>
            <span className="brand-sub">Ethics &amp; Misconduct Reporting</span>
          </div>
        </NavLink>

        {/* Hamburger (mobile) */}
        <button
          className="navbar-toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className={`hamburger ${menuOpen ? 'open' : ''}`} />
        </button>

        {/* Nav links */}
        <ul className={`navbar-nav ${menuOpen ? 'nav-open' : ''}`}>
          <li><NavLink to="/"       end onClick={close}>Home</NavLink></li>
          <li><NavLink to="/about"      onClick={close}>About</NavLink></li>
          <li><NavLink to="/submit"     onClick={close}>Report Incident</NavLink></li>
          <li><NavLink to="/track"      onClick={close}>Track Report</NavLink></li>

          {user ? (
            <>
              <li>
                <NavLink to="/admin/dashboard" onClick={close}>Dashboard</NavLink>
              </li>
              <li>
                <button onClick={handleSignOut} className="signout-btn">
                  Sign Out
                </button>
              </li>
            </>
          ) : (
            <li>
              <NavLink
                to="/officer/login"
                onClick={close}
                style={({ isActive }) => ({
                  background: isActive ? 'var(--clr-accent)' : 'rgba(255,255,255,.12)',
                  color: isActive ? 'var(--clr-primary-dark)' : '#fff',
                  border: '1px solid rgba(255,255,255,.25)',
                  borderRadius: 'var(--radius)',
                  padding: '6px 16px',
                  fontWeight: 600,
                })}
              >
                Login
              </NavLink>
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}
