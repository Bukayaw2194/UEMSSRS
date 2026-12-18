import React from 'react'
import { Link } from 'react-router-dom'
import bduLogo from '../assets/bdu-logo.svg'
import bduBuilding from '../assets/bdu-building.jpg'

export default function HomePage() {
  return (
    <>
      {/* ── Hero ── */}
      <div className="hero">
        <img src={bduLogo} alt="Bahir Dar University" className="hero-logo" />
        <p className="hero-tagline">Bahir Dar University</p>
        <h1>Ethics &amp; Misconduct Reporting</h1>
        <p>
          A safe, confidential, and secure channel to report misconduct, harassment,
          corruption, or any breach of university policy.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/submit" className="btn btn-accent btn-lg">
            📋 Submit a Report
          </Link>
          <Link to="/track" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
            🔍 Track My Report
          </Link>
        </div>
      </div>

      {/* ── BDU Building Image ── */}
      <div className="bdu-building-section">
        <div className="container">
          <div className="bdu-building-wrap">
            <img
              src={bduBuilding}
              alt="Bahir Dar University Main Building"
              className="bdu-building-img"
            />
            <div className="bdu-building-caption">
              <h2>Bahir Dar University</h2>
              <p>
                Established in 1963, Bahir Dar University is one of Ethiopia's leading universities,
                committed to academic excellence, integrity, and the welfare of its community.
                Our motto: <em style={{ color: 'var(--clr-accent)' }}>"Wisdom at the Source of the Blue Nile."</em>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Cards ── */}
      <div className="container">
        <div className="home-cards">
          <div className="card">
            <div className="card-icon">📋</div>
            <h2>Submit a Report</h2>
            <p>
              Report an incident anonymously or with your contact details. Your
              submission is encrypted and confidential.
            </p>
            <Link to="/submit" className="btn btn-primary">
              Start Report →
            </Link>
          </div>

          <div className="card">
            <div className="card-icon">🔍</div>
            <h2>Track Your Report</h2>
            <p>
              Already submitted a report? Use your case reference and access code
              to check its current status and updates.
            </p>
            <Link to="/track" className="btn btn-secondary">
              Track Report →
            </Link>
          </div>

          <div className="card">
            <div className="card-icon">🔒</div>
            <h2>Your Privacy Matters</h2>
            <p>
              Anonymous reports never store your personal details. Contact
              information is used only to follow up on your report.
            </p>
            <Link to="/about" className="btn btn-secondary">
              Learn More →
            </Link>
          </div>

          <div className="card">
            <div className="card-icon">⚖️</div>
            <h2>Fair Investigation</h2>
            <p>
              Every report is reviewed fairly by trained safeguarding officers
              who follow university policy and legal obligations.
            </p>
            <Link to="/about" className="btn btn-secondary">
              Learn More →
            </Link>
          </div>
        </div>

        <div className="alert alert-info" style={{ maxWidth: 760, margin: '0 auto 48px' }}>
          <span className="alert-icon">ℹ️</span>
          <div>
            <strong>Confidentiality guaranteed.</strong> All reports are handled with
            strict confidentiality. Anonymous reports cannot be traced back to you.
            Officers handling reports are bound by university policy and legal obligations.
          </div>
        </div>
      </div>
    </>
  )
}
