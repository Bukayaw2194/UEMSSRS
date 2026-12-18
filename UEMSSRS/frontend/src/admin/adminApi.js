/**
 * Admin Dashboard API — all calls go through the authenticated axios instance.
 * Supports all 7 roles: INTAKE_OFFICER, CASE_MANAGER, INVESTIGATOR,
 * DECISION_AUTHORITY, SYSTEM_ADMINISTRATOR, AUDITOR, REPORTER
 */
import api from '../api'

// ── Dashboard ─────────────────────────────────────────────────────────────
export const getAdminDashboard = ()         => api.get('/officer/dashboard')

// ── Reports ───────────────────────────────────────────────────────────────
export const listAdminReports  = (params)   => api.get('/officer/reports', { params })
export const getAdminReport    = (caseRef)  => api.get(`/officer/reports/${caseRef}`)
export const updateAdminReport = (caseRef, body) => api.patch(`/officer/reports/${caseRef}`, body)
export const addAdminNote      = (caseRef, body) => api.post(`/officer/reports/${caseRef}/notes`, body)

// ── Officers / Users ──────────────────────────────────────────────────────
export const listAdminOfficers  = ()            => api.get('/officer/officers')
export const listAdminUsers     = (params)      => api.get('/officer/admin/users', { params })
export const getAdminUser       = (id)          => api.get(`/officer/admin/users/${id}`)
export const updateAdminUser    = (id, body)    => api.patch(`/officer/admin/users/${id}`, body)
export const createAdminUser    = (body)        => api.post('/officer/admin/users', body)
export const getMyProfile       = ()            => api.get('/officer/me')
export const updateMyProfile    = (body)        => api.patch('/officer/me', body)
export const changeMyPassword   = (body)        => api.post('/officer/me/password', body)

// ── Categories ────────────────────────────────────────────────────────────
export const getAdminCategories = ()        => api.get('/categories')

// ── Evidence ─────────────────────────────────────────────────────────────
export const getEvidenceDownloadUrl = (id) => `/api/officer/evidence/${id}/download`

// ── Audit Log ─────────────────────────────────────────────────────────────
export const getAuditLog = (params) => api.get('/officer/audit', { params })

// ── Helper: extract API error message ─────────────────────────────────────
export function extractError(err, fallback = 'An unexpected error occurred.') {
  const data = err?.response?.data
  if (!data) return fallback
  if (typeof data === 'string') return data
  return data.detail || data.message || (data.errors ? Object.values(data.errors).join(' ') : fallback)
}
