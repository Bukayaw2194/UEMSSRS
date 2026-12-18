import React from 'react'

const STATUS_CONFIG = {
  SUBMITTED:    { label: 'Submitted',     cls: 'rd-badge--submitted',    icon: '📥' },
  UNDER_REVIEW: { label: 'Under Review',  cls: 'rd-badge--review',       icon: '🔍' },
  ASSIGNED:     { label: 'Accepted',      cls: 'rd-badge--assigned',     icon: '✅' },
  INVESTIGATING:{ label: 'Investigating', cls: 'rd-badge--investigating', icon: '🔎' },
  RESOLVED:     { label: 'Resolved',      cls: 'rd-badge--resolved',     icon: '✔️'  },
  CLOSED:       { label: 'Closed',        cls: 'rd-badge--closed',       icon: '🔒' },
}

export default function StatusBadge({ status, showIcon = false }) {
  const cfg = STATUS_CONFIG[status] || { label: status, cls: 'rd-badge--unknown', icon: '❓' }
  return (
    <span className={`rd-badge ${cfg.cls}`}>
      {showIcon && <span aria-hidden="true">{cfg.icon} </span>}
      {cfg.label}
    </span>
  )
}

export function statusLabel(status) {
  return STATUS_CONFIG[status]?.label ?? status
}

export function statusIcon(status) {
  return STATUS_CONFIG[status]?.icon ?? '❓'
}
