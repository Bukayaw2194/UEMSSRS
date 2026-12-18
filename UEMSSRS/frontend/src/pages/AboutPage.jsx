import React from 'react'
import { Link } from 'react-router-dom'
import bduLogo from '../assets/bdu-logo.svg'
import bduBuilding from '../assets/bdu-building.jpg'

export default function AboutPage() {
  return (
    <>
      {/* ── Hero ── */}
      <div className="hero" style={{ padding: '48px 24px' }}>
        <img src={bduLogo} alt="Bahir Dar University" className="hero-logo" />
        <p className="hero-tagline">About</p>
        <h1>UEMSSRS</h1>
        <p>
          University Ethics, Misconduct and Safeguarding Reporting System
        </p>
      </div>

      <div className="container" style={{ padding: '48px 24px' }}>

        {/* ── BDU Building Image ── */}
        <div className="bdu-building-wrap" style={{
          marginBottom: 48,
          background: 'var(--clr-primary-dark)',
          borderRadius: 'var(--radius-lg)',
          padding: 24,
          border: '2px solid var(--clr-accent)',
          boxShadow: 'var(--shadow-lg)',
        }}>
          <img
            src={bduBuilding}
            alt="Bahir Dar University Main Building"
            className="bdu-building-img"
          />
        </div>

        {/* ── About BDU ── */}
        <div className="detail-section" style={{ marginBottom: 24 }}>
          <h3>🏛️ About Bahir Dar University</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--clr-text-secondary)' }}>
            Bahir Dar University (BDU) is a public university located in Bahir Dar, the capital
            of the Amhara Region of Ethiopia. Founded in 1963, it is one of the oldest and most
            prestigious universities in Ethiopia. BDU is committed to providing quality education,
            fostering research, and contributing to the development of society through integrity,
            transparency, and ethical conduct.
          </p>
        </div>

        {/* ── About the System ── */}
        <div className="detail-section" style={{ marginBottom: 24 }}>
          <h3>📋 About This System</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--clr-text-secondary)', marginBottom: 16 }}>
            The University Ethics, Misconduct and Safeguarding Reporting System (UEMSSRS) is a
            secure digital platform that enables students, staff, and stakeholders to report
            incidents of misconduct, harassment, corruption, or any violation of university policy.
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--clr-text-secondary)' }}>
            The system is designed to ensure that every report is handled with the utmost
            confidentiality, fairness, and professionalism by trained officers.
          </p>
        </div>

        {/* ── Features ── */}
        <div className="detail-section" style={{ marginBottom: 24 }}>
          <h3>✨ Key Features</h3>
          <div className="home-cards" style={{ padding: '16px 0 0' }}>
            <div className="card">
              <div className="card-icon">🔒</div>
              <h2>Anonymous Reporting</h2>
              <p>Submit reports without revealing your identity. Your privacy is fully protected.</p>
            </div>
            <div className="card">
              <div className="card-icon">🔍</div>
              <h2>Report Tracking</h2>
              <p>Track the progress of your report at any time using your case reference code.</p>
            </div>
            <div className="card">
              <div className="card-icon">⚖️</div>
              <h2>Fair Investigation</h2>
              <p>All reports are investigated fairly by qualified officers following university policy.</p>
            </div>
          </div>
        </div>

        {/* ── Reportable Incidents ── */}
        <div className="detail-section" style={{ marginBottom: 24 }}>
          <h3>📌 What Can Be Reported</h3>
          <ul style={{ paddingLeft: 20, lineHeight: 2, color: 'var(--clr-text-secondary)', fontSize: 15 }}>
            <li>Harassment and bullying</li>
            <li>Sexual misconduct</li>
            <li>Discrimination based on race, gender, religion, or disability</li>
            <li>Corruption and academic fraud</li>
            <li>Safeguarding concerns involving vulnerable persons</li>
            <li>Data and privacy breaches</li>
            <li>Research misconduct</li>
            <li>Staff misconduct and abuse of authority</li>
          </ul>
        </div>

        {/* ── Contact ── */}
        <div className="detail-section" style={{ marginBottom: 48 }}>
          <h3>📞 Contact</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--clr-text-secondary)' }}>
            <strong>Bahir Dar University</strong><br />
            Bahir Dar, Amhara Region, Ethiopia<br />
            Website: <a href="https://www.bdu.edu.et" target="_blank" rel="noreferrer">www.bdu.edu.et</a>
          </p>
        </div>

        {/* ── CTA ── */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Link to="/submit" className="btn btn-primary btn-lg" style={{ marginRight: 12 }}>
            📋 Submit a Report
          </Link>
          <Link to="/track" className="btn btn-secondary btn-lg">
            🔍 Track a Report
          </Link>
        </div>

      </div>
    </>
  )
}
