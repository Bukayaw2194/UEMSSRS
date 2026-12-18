import React, { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { login } from '../api'
import { useAuth } from '../AuthContext'
import bduLogo from '../assets/bdu-logo.svg'

export default function OfficerLoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  // Already logged in → go to dashboard
  if (user) return <Navigate to="/admin/dashboard" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Username and password are required.')
      return
    }
    setLoading(true)
    try {
      const res = await login({ username: username.trim(), password })
      const { token, username: uname, fullName, role } = res.data
      signIn({ username: uname, fullName, role }, token)
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      const status = err?.response?.status
      if (status === 401 || status === 403) {
        setError('Invalid username or password. Please try again.')
      } else if (status === 423) {
        setError('Account is locked or inactive. Contact your administrator.')
      } else {
        setError('Login failed. Please check your connection and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 68px)',
      background: 'linear-gradient(135deg, #082B50 0%, #0d3d6e 50%, #082B50 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background dot pattern */}
      <div style={{
        position: 'absolute', inset: 0, opacity: .04,
        backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        pointerEvents: 'none',
      }} />

      <div style={{
        background: '#fff',
        borderRadius: 20,
        padding: '44px 40px',
        width: '100%',
        maxWidth: 440,
        boxShadow: '0 20px 60px rgba(0,0,0,.35)',
        position: 'relative',
        zIndex: 1,
        borderTop: '5px solid #FFC107',
      }}>
        {/* Logo + branding */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img
            src={bduLogo}
            alt="Bahir Dar University"
            style={{
              width: 72, height: 72,
              borderRadius: '50%',
              border: '3px solid #FFC107',
              background: '#fff',
              padding: 2,
              boxShadow: '0 4px 16px rgba(8,43,80,.2)',
              marginBottom: 14,
              display: 'block',
              margin: '0 auto 14px',
            }}
          />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#082B50', marginBottom: 4 }}>
            UEMSSRS
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5, maxWidth: 300, margin: '0 auto 10px' }}>
            University Ethics, Misconduct &amp; Safeguarding Reporting System
          </p>
          <span style={{
            display: 'inline-block',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: 'uppercase',
            color: '#FFC107',
            background: '#082B50',
            padding: '4px 12px',
            borderRadius: 999,
          }}>
            Staff Portal — Bahir Dar University
          </span>
        </div>

        {error && (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            padding: '12px 16px',
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: 10,
            color: '#991b1b',
            fontSize: 13.5,
            marginBottom: 20,
          }}>
            <span>⚠️</span>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div style={{ marginBottom: 18 }}>
            <label htmlFor="login-username" style={{
              display: 'block', fontSize: 13, fontWeight: 600,
              color: '#263449', marginBottom: 6,
            }}>
              Username
            </label>
            <input
              id="login-username"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              placeholder="Enter your username"
              style={{ borderRadius: 10 }}
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="login-password" style={{
              display: 'block', fontSize: 13, fontWeight: 600,
              color: '#263449', marginBottom: 6,
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter your password"
                style={{ borderRadius: 10, paddingRight: 44 }}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                style={{
                  position: 'absolute', right: 10, top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 16, color: '#94a3b8', padding: '2px 4px',
                  lineHeight: 1,
                }}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPwd ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px 20px',
              background: loading ? '#94a3b8' : '#082B50',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontFamily: 'inherit',
            }}
          >
            {loading ? '⏳ Signing in…' : '🔑 Sign In to Dashboard'}
          </button>
        </form>

        <div style={{
          marginTop: 24,
          paddingTop: 20,
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'center',
        }}>
          <p style={{ fontSize: 12.5, color: '#94a3b8', textAlign: 'center', margin: 0 }}>
            Not a staff member?{' '}
            <Link to="/submit" style={{ color: '#082B50', fontWeight: 600 }}>
              Submit an anonymous report
            </Link>
          </p>
          <p style={{ fontSize: 12.5, color: '#94a3b8', textAlign: 'center', margin: 0 }}>
            Already submitted?{' '}
            <Link to="/track" style={{ color: '#082B50', fontWeight: 600 }}>
              Track your report
            </Link>
          </p>
        </div>

        <p style={{ marginTop: 16, fontSize: 11, color: '#cbd5e1', textAlign: 'center' }}>
          🔒 Secure portal · All access is logged and audited
        </p>
      </div>
    </div>
  )
}
