import React, { useEffect, useState } from 'react'
import { getMyProfile, updateMyProfile, extractError } from '../adminApi'
import { useAuth } from '../../AuthContext'
import PageHeader from '../components/PageHeader'
import Spinner    from '../components/Spinner'
import Alert      from '../components/Alert'
import { RoleBadge } from '../components/StatusBadge'

function fmt(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function AdminProfilePage() {
  const { user, signIn } = useAuth()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  const [fullName, setFullName] = useState('')
  const [email,    setEmail]    = useState('')
  const [saving,   setSaving]   = useState(false)
  const [saveErr,  setSaveErr]  = useState('')
  const [saveOk,   setSaveOk]   = useState('')

  const load = () => {
    setLoading(true)
    getMyProfile()
      .then((r) => {
        setProfile(r.data)
        setFullName(r.data.fullName || '')
        setEmail(r.data.email || '')
      })
      .catch(() => setError('Could not load profile.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaveErr('')
    setSaveOk('')
    if (!fullName.trim()) { setSaveErr('Full name is required.'); return }
    if (!email.trim())    { setSaveErr('Email is required.'); return }
    setSaving(true)
    try {
      const res = await updateMyProfile({ fullName: fullName.trim(), email: email.trim() })
      setProfile(res.data)
      setSaveOk('Profile updated successfully.')
      // Update auth context with new name
      if (user) {
        const token = localStorage.getItem('uemssrs_token')
        signIn({ ...user, fullName: res.data.fullName, email: res.data.email }, token)
      }
    } catch (err) {
      setSaveErr(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner />

  if (error) return (
    <div className="adm-page">
      <Alert type="danger">{error}</Alert>
    </div>
  )

  const initials = (profile?.fullName || profile?.username || '?')
    .split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="adm-page">
      <PageHeader
        icon="👤"
        title="My Profile"
        subtitle="View and update your personal information"
      />

      <div className="adm-profile-card" style={{ maxWidth: 700 }}>
        {/* Profile header */}
        <div className="adm-profile-card__header">
          <div className="adm-profile-card__avatar">{initials}</div>
          <div className="adm-profile-card__info">
            <h2>{profile?.fullName}</h2>
            <p style={{ marginBottom: 6 }}>{profile?.email}</p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <RoleBadge role={profile?.role} />
              <span style={{
                fontSize: 11,
                background: profile?.active ? 'rgba(22,163,74,.2)' : 'rgba(220,38,38,.2)',
                color: profile?.active ? '#86efac' : '#fca5a5',
                padding: '2px 8px',
                borderRadius: 999,
                fontWeight: 600,
              }}>
                {profile?.active ? '● Active' : '● Inactive'}
              </span>
            </div>
          </div>
        </div>

        <div className="adm-profile-card__body">
          {/* Read-only info */}
          <div className="adm-two-col" style={{ marginBottom: 24, gap: 16 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, display: 'block', marginBottom: 4 }}>
                Username
              </label>
              <div style={{
                padding: '9px 12px',
                background: 'var(--adm-surface-alt)',
                border: '1px solid var(--adm-border)',
                borderRadius: 'var(--adm-radius)',
                fontSize: 14,
                fontFamily: 'monospace',
                color: 'var(--adm-text)',
              }}>
                {profile?.username}
              </div>
              <p style={{ fontSize: 11, color: 'var(--adm-text-muted)', marginTop: 4 }}>
                Username cannot be changed.
              </p>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, display: 'block', marginBottom: 4 }}>
                Role
              </label>
              <div style={{
                padding: '9px 12px',
                background: 'var(--adm-surface-alt)',
                border: '1px solid var(--adm-border)',
                borderRadius: 'var(--adm-radius)',
                fontSize: 14,
              }}>
                <RoleBadge role={profile?.role} />
              </div>
              <p style={{ fontSize: 11, color: 'var(--adm-text-muted)', marginTop: 4 }}>
                Role is assigned by administrators.
              </p>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, display: 'block', marginBottom: 4 }}>
                Account Created
              </label>
              <div style={{ padding: '9px 12px', background: 'var(--adm-surface-alt)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius)', fontSize: 14 }}>
                {fmt(profile?.createdAt)}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--adm-text-muted)', textTransform: 'uppercase', letterSpacing: .5, display: 'block', marginBottom: 4 }}>
                Last Updated
              </label>
              <div style={{ padding: '9px 12px', background: 'var(--adm-surface-alt)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius)', fontSize: 14 }}>
                {fmt(profile?.updatedAt)}
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--adm-border)', marginBottom: 24 }} />

          {/* Editable fields */}
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--adm-navy)', marginBottom: 20 }}>
            Edit Information
          </h3>

          {saveErr && <Alert type="danger"  onDismiss={() => setSaveErr('')}>{saveErr}</Alert>}
          {saveOk  && <Alert type="success" onDismiss={() => setSaveOk('')}>{saveOk}</Alert>}

          <form onSubmit={handleSave} className="adm-form">
            <div className="adm-form-row">
              <div className="adm-form-group">
                <label htmlFor="prf-fullname">
                  Full Name <span className="adm-required">*</span>
                </label>
                <input
                  id="prf-fullname"
                  className="adm-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={255}
                  placeholder="Your full name"
                />
              </div>
              <div className="adm-form-group">
                <label htmlFor="prf-email">
                  Email Address <span className="adm-required">*</span>
                </label>
                <input
                  id="prf-email"
                  type="email"
                  className="adm-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={255}
                  placeholder="your.email@bdu.edu.et"
                />
              </div>
            </div>

            <button
              type="submit"
              className="adm-btn adm-btn--primary"
              disabled={saving}
            >
              {saving ? (
                <><span className="adm-spinner-inline" /> Saving…</>
              ) : (
                '✔ Save Changes'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
