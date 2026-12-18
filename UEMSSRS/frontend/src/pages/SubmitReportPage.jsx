import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCategories, submitReport } from '../api'

const MAX_DESC = 10000
const MAX_FILES = 5
const MAX_FILE_MB = 10

function extractErrors(err) {
  const data = err?.response?.data
  if (!data) return 'An unexpected error occurred. Please try again.'
  if (typeof data === 'string') return data
  if (data.message) return data.message
  if (data.errors) return Object.values(data.errors).join(' ')
  return 'Submission failed. Please check your inputs and try again.'
}

export default function SubmitReportPage() {
  const [categories, setCategories] = useState([])
  const [anonymous, setAnonymous] = useState(true)
  const [form, setForm] = useState({
    reporterName: '',
    reporterEmail: '',
    reporterPhone: '',
    categoryId: '',
    incidentDate: '',
    incidentLocation: '',
    peopleInvolved: '',
    description: '',
  })
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    getCategories()
      .then((r) => setCategories(r.data))
      .catch(() => {})
  }, [])

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.categoryId) e.categoryId = 'Please select a category.'
    if (!form.description.trim()) e.description = 'Please describe the incident.'
    else if (form.description.length < 20) e.description = 'Description must be at least 20 characters.'
    if (!anonymous) {
      if (form.reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.reporterEmail))
        e.reporterEmail = 'Please enter a valid email address.'
    }
    return e
  }

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files)
    const oversized = picked.filter((f) => f.size > MAX_FILE_MB * 1024 * 1024)
    if (oversized.length) {
      setErrors((er) => ({ ...er, files: `Files must be under ${MAX_FILE_MB} MB each.` }))
      return
    }
    if (picked.length + files.length > MAX_FILES) {
      setErrors((er) => ({ ...er, files: `You can upload at most ${MAX_FILES} files.` }))
      return
    }
    setErrors((er) => ({ ...er, files: '' }))
    setFiles((prev) => [...prev, ...picked])
  }

  const removeFile = (idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }

    const fd = new FormData()
    fd.append('anonymous', String(anonymous))
    if (!anonymous) {
      if (form.reporterName) fd.append('reporterName', form.reporterName)
      if (form.reporterEmail) fd.append('reporterEmail', form.reporterEmail)
      if (form.reporterPhone) fd.append('reporterPhone', form.reporterPhone)
    }
    fd.append('categoryId', form.categoryId)
    if (form.incidentDate) fd.append('incidentDate', form.incidentDate)
    if (form.incidentLocation) fd.append('incidentLocation', form.incidentLocation)
    if (form.peopleInvolved) fd.append('peopleInvolved', form.peopleInvolved)
    fd.append('description', form.description)
    files.forEach((f) => fd.append('files', f))

    setSubmitting(true)
    try {
      const res = await submitReport(fd)
      setResult(res.data)
    } catch (err) {
      setServerError(extractErrors(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <div className="container">
        <div className="success-panel">
          <div className="success-icon">✅</div>
          <h2>Report Submitted</h2>
          <p>{result.message || 'Your report has been received.'}</p>
          <div className="code-box">
            <span>Case Reference</span>
            <strong>{result.caseReference}</strong>
          </div>
          <div className="code-box">
            <span>Access Code — save this, it will not be shown again</span>
            <strong>{result.accessCode}</strong>
          </div>
          <p style={{ fontSize: 13, marginTop: 8 }}>
            Use these credentials on the <Link to="/track">Track Report</Link> page
            to check your report's status.
          </p>
          <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/track" className="btn btn-primary">Track this Report</Link>
            <Link to="/" className="btn btn-secondary">Return Home</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="form-card">
        <Link to="/" className="back-link">← Home</Link>
        <h2>Submit a Report</h2>
        <p className="subtitle">
          All fields marked <span style={{ color: 'var(--clr-danger)' }}>*</span> are required.
          Your submission is handled with strict confidentiality.
        </p>

        {serverError && (
          <div className="alert alert-danger">
            <span className="alert-icon">⚠️</span>
            <div>{serverError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Anonymity toggle */}
          <div className="form-group">
            <label>Submission type <span className="required">*</span></label>
            <div className="toggle-group">
              <div className="toggle-option">
                <input
                  type="radio" id="anon-yes" name="anonymous"
                  checked={anonymous}
                  onChange={() => setAnonymous(true)}
                />
                <label htmlFor="anon-yes">🕵️ Anonymous</label>
              </div>
              <div className="toggle-option">
                <input
                  type="radio" id="anon-no" name="anonymous"
                  checked={!anonymous}
                  onChange={() => setAnonymous(false)}
                />
                <label htmlFor="anon-no">👤 Identified</label>
              </div>
            </div>
            {anonymous && (
              <div className="alert alert-info" style={{ marginBottom: 0 }}>
                <span className="alert-icon">ℹ️</span>
                <div>Your personal details will not be stored in an anonymous report.</div>
              </div>
            )}
          </div>

          {/* Contact info */}
          {!anonymous && (
            <>
              <hr className="divider" />
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="reporterName">Full Name</label>
                  <input
                    id="reporterName" className="form-control"
                    value={form.reporterName} onChange={set('reporterName')}
                    placeholder="Your full name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reporterEmail">Email Address</label>
                  <input
                    id="reporterEmail" type="email"
                    className={`form-control${errors.reporterEmail ? ' error' : ''}`}
                    value={form.reporterEmail} onChange={set('reporterEmail')}
                    placeholder="you@example.com"
                  />
                  {errors.reporterEmail && <p className="form-error">{errors.reporterEmail}</p>}
                </div>
              </div>
              <div className="form-group" style={{ maxWidth: '50%' }}>
                <label htmlFor="reporterPhone">Phone Number</label>
                <input
                  id="reporterPhone" className="form-control"
                  value={form.reporterPhone} onChange={set('reporterPhone')}
                  placeholder="+1 555 000 0000"
                />
              </div>
              <hr className="divider" />
            </>
          )}

          {/* Incident details */}
          <div className="form-group">
            <label htmlFor="categoryId">Category <span className="required">*</span></label>
            <select
              id="categoryId"
              className={`form-control${errors.categoryId ? ' error' : ''}`}
              value={form.categoryId} onChange={set('categoryId')}
            >
              <option value="">— Select a category —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            {errors.categoryId && <p className="form-error">{errors.categoryId}</p>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="incidentDate">Date of Incident</label>
              <input
                id="incidentDate" type="date"
                className="form-control"
                value={form.incidentDate} onChange={set('incidentDate')}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="form-group">
              <label htmlFor="incidentLocation">Location</label>
              <input
                id="incidentLocation" className="form-control"
                value={form.incidentLocation} onChange={set('incidentLocation')}
                placeholder="e.g. Building A, Room 203"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="peopleInvolved">People Involved</label>
            <input
              id="peopleInvolved" className="form-control"
              value={form.peopleInvolved} onChange={set('peopleInvolved')}
              placeholder="Names or roles (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="description"
              className={`form-control${errors.description ? ' error' : ''}`}
              value={form.description} onChange={set('description')}
              placeholder="Describe what happened in detail. Include dates, times, locations, and any other relevant information."
              maxLength={MAX_DESC}
              rows={6}
            />
            <div className="char-count">
              {form.description.length} / {MAX_DESC}
            </div>
            {errors.description && <p className="form-error">{errors.description}</p>}
          </div>

          {/* File upload */}
          <div className="form-group">
            <label>Evidence Files (optional)</label>
            <input
              type="file" multiple
              accept="image/*,application/pdf,.doc,.docx,.txt,video/mp4"
              className="form-control"
              onChange={handleFiles}
            />
            <p style={{ fontSize: 12, color: 'var(--clr-muted)', marginTop: 4 }}>
              Accepted: images, PDF, Word docs, text files, MP4 video — max {MAX_FILE_MB} MB each, up to {MAX_FILES} files.
            </p>
            {errors.files && <p className="form-error">{errors.files}</p>}
            {files.length > 0 && (
              <ul className="file-list" style={{ marginTop: 10 }}>
                {files.map((f, i) => (
                  <li key={i} className="file-item">
                    <span className="file-name">📎 {f.name}</span>
                    <span className="file-size">{(f.size / 1024).toFixed(0)} KB</span>
                    <button
                      type="button" className="btn btn-sm btn-danger"
                      onClick={() => removeFile(i)}
                    >✕</button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="alert alert-warning">
            <span className="alert-icon">⚠️</span>
            <div>
              <strong>Before submitting:</strong> Review your report for accuracy.
              False reports may result in disciplinary action.
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={submitting}>
            {submitting ? '⏳ Submitting…' : '📤 Submit Report'}
          </button>
        </form>
      </div>
    </div>
  )
}
