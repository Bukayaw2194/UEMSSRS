import React, { useState } from 'react'
import { useLocation, Link, useNavigate } from 'react-router-dom'

export default function ReporterSubmitSuccessPage() {
  const { state }         = useLocation()
  const navigate          = useNavigate()
  const [copied, setCopied] = useState(false)

  if (!state?.caseReference) {
    navigate('/reporter/submit', { replace: true })
    return null
  }

  const { caseReference, accessCode } = state

  function copyToClipboard(text) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="rd-page">
      <div className="rd-success-panel">
        <div className="rd-success-panel__icon">✅</div>
        <h2>Report Submitted Successfully</h2>
        <p>
          Your report has been received and will be reviewed by a university ethics officer.
          Please save the details below — you will need them to track your report.
        </p>

        <div className="rd-code-box">
          <div className="rd-code-box__row">
            <div>
              <span className="rd-code-box__label">Case Reference</span>
              <strong className="rd-code-box__value">{caseReference}</strong>
            </div>
            <div>
              <span className="rd-code-box__label">Access Code</span>
              <strong className="rd-code-box__value">{accessCode}</strong>
            </div>
          </div>
          <button
            type="button"
            className="rd-btn rd-btn--ghost rd-btn--sm"
            style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
            onClick={() => copyToClipboard(`Case Reference: ${caseReference}\nAccess Code: ${accessCode}`)}
          >
            {copied ? '✔️ Copied!' : '📋 Copy Reference & Code'}
          </button>
        </div>

        <div className="rd-alert rd-alert--warning" style={{ textAlign: 'left', marginBottom: 24 }}>
          <span>⚠️</span>
          <div>
            <strong>Important:</strong> Save your Case Reference and Access Code securely.
            They are the only way to track your report's progress. We cannot recover them for you.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/reporter/my-reports" className="rd-btn rd-btn--primary">
            📁 View My Reports
          </Link>
          <Link to={`/reporter/my-reports/${caseReference}`} className="rd-btn rd-btn--secondary">
            🔍 Track This Report
          </Link>
          <Link to="/reporter/submit" className="rd-btn rd-btn--ghost">
            + Submit Another
          </Link>
        </div>
      </div>
    </div>
  )
}
