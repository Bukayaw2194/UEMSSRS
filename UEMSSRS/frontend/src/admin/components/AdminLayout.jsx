import React, { useState, useEffect } from 'react'
import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'
import '../admin.css'

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('adm_sidebar_collapsed') === 'true' } catch { return false }
  })

  useEffect(() => {
    try { localStorage.setItem('adm_sidebar_collapsed', collapsed) } catch {}
  }, [collapsed])

  // Auto-close sidebar on mobile when route changes
  const handleClose = () => setSidebarOpen(false)

  return (
    <div className="adm-layout">
      <AdminSidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={handleClose}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <div className={`adm-layout__main${collapsed ? ' sidebar-collapsed' : ''}`}>
        <AdminTopbar onMenuToggle={() => setSidebarOpen((o) => !o)} />
        <main className="adm-layout__content" id="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}
