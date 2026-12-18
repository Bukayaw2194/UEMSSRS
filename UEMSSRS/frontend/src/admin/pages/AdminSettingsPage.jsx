import React, { useState } from 'react'
import { changeMyPassword, extractError } from '../adminApi'
import PageHeader from '../components/PageHeader'
import Alert      from '../components/Alert'

function PasswordInput({ id, label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  return (
    <div className="adm-form-group">
      <label htmlFor={id}>{label} <span className="adm-required">*</span></label>
      <div className="adm-password-wrap">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          className="adm-input"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
        />
        <button
          type="button"
          className="adm-password-toggle"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? '🙈' : '👁️'}
        </button>
      </div>
    </div>
  )
}

function passwordStrength(pwd) {
  if (!pwd) return { score: 0, label: '', color: '' }
  let score = 0
  if (pwd.length >= 8)  score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  if (score <= 1) return { score, label: 'Weak',   color: '#dc2626' }
  if (score <= 2) return { score, label: 'Fair',   color: '#d97706' }
  if (score <= 3) return { score, label: 'Good',   color: '#2563eb' }
  return               { score, label: 'Strong', color: '#16a34a' }
}

export default function AdminSettingsPage() {
  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd,     setNewPwd]     = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [saving,     setSaving]     = useState(false)
  const [err,        setErr]        = useState('')
  const [ok,         setOk]         = useState('')

  const strength = passwordStrength(newPwd)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErr('')
    setOk('')

    if (!currentPwd) { setErr('Current password is required.'); return }
    if (!newPwd)     { setErr('New password is required.'); return }
    if (newPwd.length < 8) { setErr('New password must be at least 8 characters.'); return }
    if (newPwd !== confirmPwd) { setErr('New password and confirmation do not match.'); return }
    if (newPwd === currentPwd) { setErr('New password must be different from current password.'); return }

    setSaving(true)
    try {
      await changeMyPassword({
        currentPassword: currentPwd,
        newPassword:     newPwd,
        confirmPassword: confirmPwd,
      })
      setOk('Password changed successfully. Please use your new password next time you sign in.')
      setCurrentPwd('')
      setNewPwd('')
      setConfirmPwd('')
    } catch (error) {
      setErr(extractError(error, 'Failed to change password. Check your current password and try again.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="adm-page">
      <PageHeader
        icon="⚙️"
        title="Account Settings"
        subtitle="Manage your security preferences"
      />

      {/* Change Password Card */}
      <div className="adm-card adm-card--section" style={{ maxWidth: 560 }}>
        <div className="adm-card__header">
          <h3>🔑 Change Password</h3>
        </div>
        <div className="adm-card__body">
          <div className="adm-alert adm-alert--info" style={{ marginBottom: 20 }}>
            <span>ℹ️</span>
            <div>
              Use a strong password with at least 8 characters, mixing uppercase, lowercase,
              numbers, and symbols.
            </div>
          </div>

          {err && <Alert type="danger"  onDismiss={() => setErr('')}>{err}</Alert>}
          {ok  && <Alert type="success" onDismiss={() => setOk('')}>{ok}</Alert>}

          <form onSubmit={handleSubmit} className="adm-form">
            <PasswordInput
              id="pwd-current"
              label="Current Password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="Enter your current password"
            />

            <PasswordInput
              id="pwd-new"
              label="New Password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Enter your new password"
            />

            {/* Strength indicator */}
            {newPwd && (
              <div style={{ marginTop: -12, marginBottom: 16 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                  {[1,2,3,4].map((n) => (
                    <div
                      key={n}
                      style={{
                        height: 4,
                        flex: 1,
                        borderRadius: 2,
                        background: n <= strength.score ? strength.color : 'var(--adm-border)',
                        transition: 'background .2s',
                      }}
                    />
                  ))}
                </div>
                {strength.label && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: strength.color }}>
                    Password strength: {strength.label}
                  </span>
                )}
              </div>
            )}

            <PasswordInput
              id="pwd-confirm"
              label="Confirm New Password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="Re-enter your new password"
            />

            {/* Match indicator */}
            {confirmPwd && (
              <div style={{ marginTop: -12, marginBottom: 16, fontSize: 12, fontWeight: 600 }}>
                {newPwd === confirmPwd
                  ? <span style={{ color: 'var(--adm-green)' }}>✓ Passwords match</span>
                  : <span style={{ color: 'var(--adm-red)' }}>✗ Passwords do not match</span>}
              </div>
            )}

            <div style={{ marginTop: 8 }}>
              <button
                type="submit"
                className="adm-btn adm-btn--primary"
                disabled={saving}
              >
                {saving ? (
                  <><span className="adm-spinner-inline" /> Changing Password…</>
                ) : (
                  '🔑 Save New Password'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Password requirements */}
      <div className="adm-card adm-card--section" style={{ maxWidth: 560 }}>
        <div className="adm-card__header"><h3>📋 Password Requirements</h3></div>
        <ul className="adm-privacy-list">
          <li>Minimum 8 characters</li>
          <li>At least one uppercase letter (A–Z) recommended</li>
          <li>At least one number (0–9) recommended</li>
          <li>At least one special character (e.g. @, #, !) recommended</li>
          <li>Must not match your current password</li>
          <li>Passwords are stored using BCrypt hashing — never in plain text</li>
        </ul>
      </div>
    </div>
  )
}
