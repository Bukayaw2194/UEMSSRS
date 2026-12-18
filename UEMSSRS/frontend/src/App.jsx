import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import SubmitReportPage from './pages/SubmitReportPage'
import TrackReportPage from './pages/TrackReportPage'
import OfficerLoginPage from './pages/OfficerLoginPage'
import ReporterDashboardApp from './reporter/ReporterDashboardApp'
import AdminDashboardApp from './admin/AdminDashboardApp'

function RequireAuth({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/officer/login" replace />
  return children
}

function PublicLayout({ children }) {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>

        {/* ── Reporter dashboard ── */}
        <Route path="/reporter/*" element={<ReporterDashboardApp />} />

        {/* ── Admin dashboard ── */}
        <Route
          path="/admin/*"
          element={
            <RequireAuth>
              <AdminDashboardApp />
            </RequireAuth>
          }
        />

        {/* ── Public pages ── */}
        <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
        <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
        <Route path="/submit" element={<PublicLayout><SubmitReportPage /></PublicLayout>} />
        <Route path="/track" element={<PublicLayout><TrackReportPage /></PublicLayout>} />
        <Route path="/officer/login" element={<PublicLayout><OfficerLoginPage /></PublicLayout>} />

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </AuthProvider>
  )
}
