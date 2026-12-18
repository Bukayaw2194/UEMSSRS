import React, { useState } from 'react'
import { useReporter } from '../ReporterContext'

export default function ReporterProfilePage() {
  const { storedReports, clearAll } = useReporter()
  const [confirmClear, setConfirmClear] = useState(false)
  const [cleared, setCleared] = useState(false)

  function handleClearAll() {
    clearAll()
    setConfirmClear(false)
    setCleared(true)
  }

  return (
    <div className="rd-page">
      <div className="rd-page__header">
        <h2>Profile &amp; Account Settings</h2>
        <p>Manage your reporter dashboard preferences and local data.</p>
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">👤 Reporter Identity</h3>
        <div className="rd-alert rd-alert--info">
          <span>ℹ️</span>
          <div>
            The Reporter Dashboard does not use accounts. Your reports are stored
            locally on this device using your browser. No personal profile is maintained
            on the server unless you provided contact details when submitting a report.
          </div>
        </div>
        <div className="rd-detail-grid" style={{ marginTop: 20 }}>
          <div className="rd-detail-field">
            <label>Device Reports</label>
            <p>{storedReports.length} report(s) tracked on this device</p>
          </div>
          <div className="rd-detail-field">
            <label>Authentication</label>
            <p>No login required — access via case reference &amp; access code</p>
          </div>
        </div>
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">🔒 Data &amp; Privacy</h3>
        <p className="rd-muted" style={{ marginBottom: 16 }}>
          Your report references and access codes are stored in your browser's local
          storage. They are never transmitted to any server except when you explicitly
          track a report. You can remove all stored data at any time.
        </p>

        {cleared ? (
          <div className="rd-alert rd-alert--success">
            <span>✅</span>
            <div>All local report data has been cleared from this device.</div>
          </div>
        ) : confirmClear ? (
          <div className="rd-confirm-box">
            <div className="rd-alert rd-alert--warning">
              <span>⚠️</span>
              <div>
                <strong>Are you sure?</strong> This will remove all {storedReports.length} report(s)
                from this device. Your reports remain on file with the university — you can
                re-add them using Track Report with your case reference and access code.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="rd-btn rd-btn--danger" onClick={handleClearAll}>
                Yes, Clear All
              </button>
              <button className="rd-btn rd-btn--ghost" onClick={() => setConfirmClear(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            className="rd-btn rd-btn--danger"
            onClick={() => setConfirmClear(true)}
            disabled={storedReports.length === 0}
          >
            🗑 Clear All Local Report Data
          </button>
        )}
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">ℹ️ About This Portal</h3>
        <div className="rd-detail-grid">
          <div className="rd-detail-field">
            <label>System</label>
            <p>University Ethics, Misconduct &amp; Safeguarding Reporting System</p>
          </div>
          <div className="rd-detail-field">
            <label>Institution</label>
            <p>Bahir Dar University</p>
          </div>
          <div className="rd-detail-field">
            <label>Portal Type</label>
            <p>Reporter Dashboard (Public Access)</p>
          </div>
          <div className="rd-detail-field">
            <label>Data Storage</label>
            <p>Browser Local Storage (this device only)</p>
          </div>
        </div>
      </div>
    </div>
  )
}
