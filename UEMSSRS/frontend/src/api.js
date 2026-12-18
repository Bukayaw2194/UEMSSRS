import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('uemssrs_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, clear token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('uemssrs_token')
      localStorage.removeItem('uemssrs_user')
      window.location.href = '/officer/login'
    }
    return Promise.reject(err)
  }
)

// ── Public API ──────────────────────────────────────────
export const getCategories = () => api.get('/categories')

export const submitReport = (formData) =>
  api.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const followUp = (body) => api.post('/reports/follow-up', body)

// ── Auth ─────────────────────────────────────────────────
export const login = (body) => api.post('/auth/login', body)

// ── Officer API ──────────────────────────────────────────
export const getDashboard = () => api.get('/officer/dashboard')

export const listReports = (params) => api.get('/officer/reports', { params })

export const getReport = (caseRef) => api.get(`/officer/reports/${caseRef}`)

export const updateReport = (caseRef, body) =>
  api.patch(`/officer/reports/${caseRef}`, body)

export const addNote = (caseRef, body) =>
  api.post(`/officer/reports/${caseRef}/notes`, body)

export const listOfficers = () => api.get('/officer/officers')

export const downloadEvidenceUrl = (evidenceId) =>
  `/api/officer/evidence/${evidenceId}/download`

export default api
