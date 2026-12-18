import React from 'react'
import { Link } from 'react-router-dom'
import { useReporter } from '../ReporterContext'

export default function ReporterTopbar({ onMenuToggle }) {
  const { storedReports } = useReporter()

  return (
    <header className="rd-topbar" role="banner">
      <div className="rd-topbar__left">
        <button
          className="rd-topbar__menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <span className="rd-topbar__hamburger" aria-hidden="true" />
        </button>
        <div className="rd-topbar__title">
          <h1>Reporter Dashboard</h1>
          <span className="rd-topbar__subtitle">Bahir Dar University — Ethics &amp; Misconduct Reporting</span>
        </div>
      </div>

      <div className="rd-topbar__right">
        <div className="rd-topbar__reports-count" title={`${storedReports.length} report(s) tracked`}>
          <span>📁</span>
          <span>{storedReports.length}</span>
        </div>
        <Link to="/" className="rd-topbar__back-link" title="Back to main site">
          ← Main Site
        </Link>
      </div>
    </header>
  )
}
