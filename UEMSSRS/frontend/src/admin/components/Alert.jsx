import React from 'react'

const ICONS = { info: 'ℹ️', success: '✅', warning: '⚠️', danger: '⚠️' }

export default function Alert({ type = 'info', children, onDismiss }) {
  return (
    <div className={`adm-alert adm-alert--${type}`} role="alert">
      <span className="adm-alert__icon" aria-hidden="true">{ICONS[type]}</span>
      <div className="adm-alert__body">{children}</div>
      {onDismiss && (
        <button className="adm-alert__close" onClick={onDismiss} aria-label="Dismiss">✕</button>
      )}
    </div>
  )
}
