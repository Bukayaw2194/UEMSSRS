import React, { useState } from 'react'
import ReporterSidebar from './ReporterSidebar'
import ReporterTopbar  from './ReporterTopbar'

export default function ReporterLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="rd-layout">
      <ReporterSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="rd-layout__main">
        <ReporterTopbar onMenuToggle={() => setSidebarOpen((o) => !o)} />
        <main className="rd-layout__content" id="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}
