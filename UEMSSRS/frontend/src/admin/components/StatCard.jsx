import React from 'react'

export default function StatCard({ icon, value, label, accent, loading, linkTo }) {
  const inner = (
    <div className="adm-stat-card" style={accent ? { borderTopColor: accent } : {}}>
      <div className="adm-stat-card__top">
        <span className="adm-stat-card__icon" aria-hidden="true">{icon}</span>
        <span className="adm-stat-card__value" style={accent ? { color: accent } : {}}>
          {loading ? '…' : value}
        </span>
      </div>
      <div className="adm-stat-card__label">{label}</div>
    </div>
  )

  if (linkTo) {
    return (
      <a href={linkTo} className="adm-stat-card-link" style={{ textDecoration: 'none' }}>
        {inner}
      </a>
    )
  }
  return inner
}
