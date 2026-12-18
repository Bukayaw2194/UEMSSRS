import React from 'react'

export default function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className="adm-empty">
      <div className="adm-empty__icon" aria-hidden="true">{icon}</div>
      {title   && <h4 className="adm-empty__title">{title}</h4>}
      {message && <p  className="adm-empty__msg">{message}</p>}
      {action  && <div className="adm-empty__action">{action}</div>}
    </div>
  )
}
