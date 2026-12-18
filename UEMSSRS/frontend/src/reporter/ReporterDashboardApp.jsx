/**
 * ReporterDashboardApp — wraps all /reporter/* routes with the
 * shared layout, context provider, and CSS.
 */
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import './reporter.css'

import { ReporterProvider } from './ReporterContext'
import ReporterLayout            from './components/ReporterLayout'
import ReporterOverviewPage      from './pages/ReporterOverviewPage'
import ReporterSubmitPage        from './pages/ReporterSubmitPage'
import ReporterSubmitSuccessPage from './pages/ReporterSubmitSuccessPage'
import ReporterMyReportsPage     from './pages/ReporterMyReportsPage'
import ReporterReportDetailPage  from './pages/ReporterReportDetailPage'
import ReporterTrackPage         from './pages/ReporterTrackPage'
import ReporterNotificationsPage from './pages/ReporterNotificationsPage'
import ReporterProfilePage       from './pages/ReporterProfilePage'
import ReporterPrivacyPage       from './pages/ReporterPrivacyPage'

export default function ReporterDashboardApp() {
  return (
    <ReporterProvider>
      <ReporterLayout>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"          element={<ReporterOverviewPage />} />
          <Route path="submit"             element={<ReporterSubmitPage />} />
          <Route path="submit/success"     element={<ReporterSubmitSuccessPage />} />
          <Route path="my-reports"         element={<ReporterMyReportsPage />} />
          <Route path="my-reports/:caseRef" element={<ReporterReportDetailPage />} />
          <Route path="track"              element={<ReporterTrackPage />} />
          <Route path="notifications"      element={<ReporterNotificationsPage />} />
          <Route path="profile"            element={<ReporterProfilePage />} />
          <Route path="privacy"            element={<ReporterPrivacyPage />} />
          <Route path="*"                  element={<Navigate to="dashboard" replace />} />
        </Routes>
      </ReporterLayout>
    </ReporterProvider>
  )
}
