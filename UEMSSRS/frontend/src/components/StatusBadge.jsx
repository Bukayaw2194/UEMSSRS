import React from 'react'

const LABELS = {
  SUBMITTED:    'Submitted',
  UNDER_REVIEW: 'Under Review',
  ASSIGNED:     'Assigned',
  INVESTIGATING:'Investigating',
  RESOLVED:     'Resolved',
  CLOSED:       'Closed',
}

export default function StatusBadge({ status }) {
  const cls = `badge badge-${status?.toLowerCase()}`
  return <span className={cls}>{LABELS[status] ?? status}</span>
}
