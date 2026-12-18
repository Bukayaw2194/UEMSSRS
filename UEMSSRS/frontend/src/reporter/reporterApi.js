/**
 * Reporter-facing API helpers.
 * Uses the same public axios instance (no auth token needed).
 */
import axios from 'axios'

const publicApi = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

/** Submit a new report (multipart/form-data). */
export const submitReport = (formData) =>
  publicApi.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

/** Fetch live status for a single report. */
export const fetchReportStatus = (caseReference, accessCode) =>
  publicApi.post('/reports/follow-up', { caseReference, accessCode })

/** Fetch all active categories for the submission form. */
export const getCategories = () => publicApi.get('/categories')
