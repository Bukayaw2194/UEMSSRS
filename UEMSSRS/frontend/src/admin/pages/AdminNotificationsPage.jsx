import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAuditLog } from '../adminApi'
import { useAuth } from '../../AuthContext'
import PageHeader from '../components/PageHeader'
import Spinner    from '../components/Spinner'
import EmptyState from '../components/EmptyState'

/**
 * Notification page built on top of audit log entries.
 * The backend has no dedicated notification entity yet, so we surface
 * relevant audit events for the authenticated user as notifications.
 */

const ACTION_META = {
  SUBMIT_REPORT:        { icon: '📥', title: 'New Report Submitted',  type: 'REPORT_RECEIVED',   color: '#1e40af' },
  ASSIGN_CASE:          { icon: '👤', title: 'Case Assigned',          type: 'CASE_ASSIGNED',     color: '#6b21a8' },
  UPDATE_STATUS:        { icon: '🔄', title: 'Status Updated',         type: 'STATUS_UPDATED',    color: '#d97706' },
  ADD_NOTE:             { icon: '💬', title: 'Note Added',             type: 'GENERAL',           color: '#0369a1' },
  DOWNLOAD_EVIDENCE:    { icon: '⬇️', title: 'Evidence Downloaded',   type: 'GENERAL',           color: '#374151' },
  LOGIN:                { icon: '🔐', title: 'Login',                  type: 'GENERAL',           color: '#374151' },
  LOGIN_FAILED:         { icon: '⚠️', title: 'Failed Login Attempt',  type: 'GENERAL',           color: '#dc2626' },
  UPDATE_PROFILE:       { icon: '👤', title: 'Profile Updated',        type: 'GENERAL',           color: '#374151' },
  CHANGE_PASSWORD:      { icon: '🔑', title: 'Password Changed',       type: 'GENERAL',           color: '#374151' },
  ADMIN_CREATE_USER:    { icon: '👥', title: 'User Created',           type: 'GENERAL',           color: '#16a34a' },
  ADMIN_UPDATE_USER:    { icon: '✏️', title: 'User Updated',           type: 'GENERAL',           color: '#374151' },
}

function fmt(dt) {
  if (!dt) return ''
  const d = new Date(dt)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function fmtFull(dt) {
  if (!dt) return ''
  return new Date(dt).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const TYPE_FILTERS = ['ALL', 'REPORT_RECEIVED', 'CASE_ASSIGNED', 'STATUS_UPDATED', 'GENERAL']

export default function AdminNotificationsPage() {
  const { user } = useAuth()
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('ALL')
  const [read, setRead]       = useState(() => {
    try { return JSON.parse(localStorage.getItem('adm_read_notifs') || '[]') } catch { return [] }
  })

  useEffect(() => {
    setLoading(true)
    // Load recent audit logs as notification-like items
    getAuditLog({ page: 0, size: 50 })
      .then((r) => setLogs(r.data.content || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const persistRead = (ids) => {
    localStorage.setItem('adm_read_notifs', JSON.stringify(ids))
    setRead(ids)
  }

  const markRead = (id) => {
    if (!read.includes(id)) persistRead([...read, id])
  }

  const markAllRead = () => {
    persistRead(logs.map((l) => l.id))
  }

  const isRead = (id) => read.includes(id)

  // Map audit log to notification
  const toNotif = (log) => {
    const meta = ACTION_META[log.action] || { icon: '🔔', title: log.action?.replace(/_/g, ' '), type: 'GENERAL', color: '#374151' }
    return { ...log, ...meta }
  }

  const notifs = logs.map(toNotif).filter((n) => {
    if (filter === 'ALL') return true
    return n.type === filter
  })

  const unreadCount = notifs.filter((n) => !isRead(n.id)).length

  return (
    <div className="adm-page">
      <PageHeader
        icon="🔔"
        title="Notifications"
        subtitle={`${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
        action={
          unreadCount > 0 && (
            <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={markAllRead}>
              ✓ Mark All as Read
            </button>
          )
        }
      />

      {/* Type filter */}
      <div className="adm-filter-bar" style={{ marginBottom: 20 }}>
        {TYPE_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`adm-btn adm-btn--sm ${filter === t ? 'adm-btn--primary' : 'adm-btn--ghost'}`}
          >
            {t === 'ALL' ? 'All' : t.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : notifs.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="No notifications"
          message="System activity notifications will appear here."
        />
      ) : (
        <div className="adm-card">
          <div className="adm-card__header">
            <h3>Recent Activity ({notifs.length})</h3>
            <span className="adm-muted" style={{ fontSize: 12 }}>
              Sourced from system audit log
            </span>
          </div>

          <div>
            {notifs.map((n) => (
              <div
                key={n.id}
                className={`adm-notif-item${!isRead(n.id) ? ' adm-notif-item--unread' : ''}`}
                onClick={() => markRead(n.id)}
              >
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: n.color + '18',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  flexShrink: 0,
                }}>
                  {n.icon}
                </div>

                <div className="adm-notif-item__body">
                  <div className="adm-notif-item__title">
                    {n.title}
                    {!isRead(n.id) && (
                      <span style={{
                        marginLeft: 8,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'var(--adm-navy)',
                        display: 'inline-block',
                        verticalAlign: 'middle',
                      }} />
                    )}
                  </div>
                  <div className="adm-notif-item__msg">
                    {n.actorId && <strong>{n.actorId}</strong>}{' '}
                    {n.action?.replace(/_/g, ' ').toLowerCase()}
                    {n.targetId && <> — <span className="adm-case-ref" style={{ fontSize: 11 }}>{n.targetId}</span></>}
                    {n.detail && <> · <em>{n.detail}</em></>}
                  </div>
                  <div className="adm-notif-item__meta">
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        background: n.color + '18',
                        color: n.color,
                        padding: '1px 7px',
                        borderRadius: 999,
                      }}
                    >
                      {n.type?.replace(/_/g, ' ')}
                    </span>
                    <span>·</span>
                    <span title={fmtFull(n.occurredAt)}>{fmt(n.occurredAt)}</span>
                    {n.ipAddress && (
                      <>
                        <span>·</span>
                        <span style={{ fontFamily: 'monospace', fontSize: 10 }}>{n.ipAddress}</span>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                  {!isRead(n.id) && (
                    <button
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      style={{ fontSize: 11 }}
                      onClick={(e) => { e.stopPropagation(); markRead(n.id) }}
                    >
                      Mark read
                    </button>
                  )}
                  {n.targetId && n.targetType === 'REPORT' && (
                    <Link
                      to={`/admin/reports/${n.targetId}`}
                      className="adm-btn adm-btn--primary adm-btn--sm"
                      style={{ fontSize: 11 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      View →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="adm-alert adm-alert--info" style={{ marginTop: 24 }}>
        <span>ℹ️</span>
        <div>
          Notifications reflect recent system audit events. Read status is stored locally in your browser.
          A dedicated notification service can be integrated when the backend notification API is available.
        </div>
      </div>
    </div>
  )
}
