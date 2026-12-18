import React from 'react'

export default function PageHeader({ icon, title, subtitle, action }) {
  return (
    <div className="adm-page-header">
      <div className="adm-page-header__left">
        {icon && <span className="adm-page-header__icon" aria-hidden="true">{icon}</span>}
        <div>
          <h1 className="adm-page-header__title">{title}</h1>
          {subtitle && <p className="adm-page-header__sub">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="adm-page-header__action">{action}</div>}
    </div>
  )
}
