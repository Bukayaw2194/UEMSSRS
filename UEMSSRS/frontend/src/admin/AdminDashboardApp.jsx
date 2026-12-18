import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import AdminLayout from './components/AdminLayout'

// Pages
import AdminDashboardPage    from './pages/AdminDashboardPage'
import AdminReportsPage      from './pages/AdminReportsPage'
import AdminReportDetailPage from './pages/AdminReportDetailPage'
import AdminTrackingPage     from './pages/AdminTrackingPage'
import AdminCasesPage        from './pages/AdminCasesPage'
import AdminAssignmentsPage  from './pages/AdminAssignmentsPage'
import AdminInvestigationsPage from './pages/AdminInvestigationsPage'
import AdminEvidencePage     from './pages/AdminEvidencePage'
import AdminDecisionsPage    from './pages/AdminDecisionsPage'
import AdminUsersPage        from './pages/AdminUsersPage'
import AdminRolesPage        from './pages/AdminRolesPage'
import AdminNotificationsPage from './pages/AdminNotificationsPage'
import AdminAuditPage        from './pages/AdminAuditPage'
import AdminProfilePage      from './pages/AdminProfilePage'
import AdminSettingsPage     from './pages/AdminSettingsPage'

// Role guard component
function RoleGuard({ children, allowedRoles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/officer/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/admin/dashboard" replace />
  }
  return children
}

const SYS_ADMIN_ROLES = ['SYSTEM_ADMINISTRATOR', 'ADMIN']
const CASE_WORK_ROLES = ['CASE_MANAGER', 'INVESTIGATOR', 'DECISION_AUTHORITY', 'SYSTEM_ADMINISTRATOR', 'ADMIN', 'SENIOR_OFFICER']
const AUDIT_ROLES     = ['AUDITOR', 'SYSTEM_ADMINISTRATOR', 'ADMIN', 'SENIOR_OFFICER']

export default function AdminDashboardApp() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/officer/login" replace />
  }

  return (
    <AdminLayout>
      <Routes>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<AdminDashboardPage />} />

        {/* Report Management */}
        <Route path="reports"           element={<AdminReportsPage />} />
        <Route path="reports/:caseRef"  element={<AdminReportDetailPage />} />
        <Route path="tracking"          element={<AdminTrackingPage />} />

        {/* Case Management */}
        <Route path="cases"          element={<RoleGuard allowedRoles={CASE_WORK_ROLES}><AdminCasesPage /></RoleGuard>} />
        <Route path="assignments"    element={<RoleGuard allowedRoles={CASE_WORK_ROLES}><AdminAssignmentsPage /></RoleGuard>} />
        <Route path="investigations" element={<RoleGuard allowedRoles={CASE_WORK_ROLES}><AdminInvestigationsPage /></RoleGuard>} />
        <Route path="evidence"       element={<RoleGuard allowedRoles={CASE_WORK_ROLES}><AdminEvidencePage /></RoleGuard>} />
        <Route path="decisions"      element={<RoleGuard allowedRoles={['DECISION_AUTHORITY','SYSTEM_ADMINISTRATOR','ADMIN']}><AdminDecisionsPage /></RoleGuard>} />

        {/* System Management */}
        <Route path="users"         element={<RoleGuard allowedRoles={SYS_ADMIN_ROLES}><AdminUsersPage /></RoleGuard>} />
        <Route path="roles"         element={<RoleGuard allowedRoles={SYS_ADMIN_ROLES}><AdminRolesPage /></RoleGuard>} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="audit"         element={<RoleGuard allowedRoles={AUDIT_ROLES}><AdminAuditPage /></RoleGuard>} />

        {/* Account */}
        <Route path="profile"  element={<AdminProfilePage />} />
        <Route path="settings" element={<AdminSettingsPage />} />

        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Routes>
    </AdminLayout>
  )
}
