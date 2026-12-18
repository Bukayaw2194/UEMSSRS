import React from 'react'

export default function ReporterPrivacyPage() {
  return (
    <div className="rd-page">
      <div className="rd-page__header">
        <h2>Privacy &amp; Security</h2>
        <p>How your report data is protected.</p>
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">🔒 Confidentiality Commitment</h3>
        <p>
          Bahir Dar University is committed to protecting the privacy and safety of all
          individuals who report misconduct. All reports are treated with the highest
          level of confidentiality.
        </p>
        <ul className="rd-privacy-list">
          <li>Your report is accessible only to authorised ethics officers.</li>
          <li>Anonymous reports contain no information that could identify you.</li>
          <li>Contact details provided in identified reports are used solely for follow-up.</li>
          <li>Report content is never shared with the subject of the report without due process.</li>
          <li>All system access is logged for accountability.</li>
        </ul>
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">🛡️ How Your Data Is Protected</h3>
        <div className="rd-privacy-grid">
          <div className="rd-privacy-card">
            <div className="rd-privacy-card__icon">🔑</div>
            <h4>Access Code Protection</h4>
            <p>
              Your access code is hashed and stored securely. It is never transmitted or
              stored in plain text on the server. Only you can view report status using
              the original access code.
            </p>
          </div>
          <div className="rd-privacy-card">
            <div className="rd-privacy-card__icon">🕵️</div>
            <h4>Anonymous Reporting</h4>
            <p>
              Anonymous reports do not store your name, email, or phone number. No
              identifying information is logged during anonymous submission. Your
              IP address is not associated with the report content.
            </p>
          </div>
          <div className="rd-privacy-card">
            <div className="rd-privacy-card__icon">🔐</div>
            <h4>Encrypted Transmission</h4>
            <p>
              All data between your browser and the server is transmitted over HTTPS,
              protecting your report from interception.
            </p>
          </div>
          <div className="rd-privacy-card">
            <div className="rd-privacy-card__icon">📱</div>
            <h4>Local Storage</h4>
            <p>
              Your case references and access codes are stored only in your browser's
              local storage. They remain on your device and are never uploaded to any
              server without your action.
            </p>
          </div>
        </div>
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">👁️ What Officers Can See</h3>
        <p style={{ marginBottom: 12 }}>Authorised ethics officers can view:</p>
        <ul className="rd-privacy-list">
          <li>Report category, incident description, date, and location.</li>
          <li>Name and contact details — only if you chose identified reporting.</li>
          <li>Evidence files you attached.</li>
          <li>Status history and case notes (officer-to-officer only).</li>
        </ul>
        <p style={{ marginTop: 12 }}>Officers <strong>cannot</strong> see:</p>
        <ul className="rd-privacy-list">
          <li>Your access code (only its hash is stored).</li>
          <li>Reports submitted by other reporters.</li>
          <li>Any information from anonymous reports that could identify you.</li>
        </ul>
      </div>

      <div className="rd-section-card">
        <h3 className="rd-section-card__title">⚖️ Your Rights</h3>
        <ul className="rd-privacy-list">
          <li>You may submit reports anonymously at any time.</li>
          <li>You may request information about how your report is being handled.</li>
          <li>You are protected against retaliation for making a good-faith report.</li>
          <li>False or malicious reports may be subject to disciplinary action.</li>
        </ul>
      </div>

      <div className="rd-alert rd-alert--info" style={{ marginTop: 8 }}>
        <span>ℹ️</span>
        <div>
          For questions about data privacy or to request information about your report,
          contact the university ethics office directly at{' '}
          <strong>ethics@bdu.edu.et</strong>.
        </div>
      </div>
    </div>
  )
}
