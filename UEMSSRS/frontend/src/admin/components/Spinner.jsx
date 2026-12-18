import React from 'react'

export default function Spinner({ size = 40 }) {
  return (
    <div className="adm-spinner-wrap">
      <div className="adm-spinner" style={{ width: size, height: size }} aria-label="Loading…" />
    </div>
  )
}

export function InlineSpinner() {
  return <span className="adm-spinner-inline" aria-label="Loading…" />
}
