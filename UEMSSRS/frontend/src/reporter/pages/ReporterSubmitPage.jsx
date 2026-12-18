import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { submitReport, getCategories } from '../reporterApi'
import { useReporter } from '../ReporterContext'

const MAX_DESC  = 10000
const MAX_FILES = 5
const MAX_MB    = 10

const ALLOWED_TYPES = [
  'image/jpeg','image/png','image/gif',
  'application/pdf','application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain','video/mp4',
]

function validateFiles(files) {
  for (const f of files) {
    if (!ALLOWED_TYPES.includes(f.type))
      return `File type not allowed: ${f.name}. Allowed: JPEG, PNG, GIF, PDF, Word, TXT, MP4.`
    if (f.size > MAX_MB * 1024 * 1024)
      return `File too large: ${f.name}. Maximum size is ${MAX_MB} MB.`
  }
  return null
}

function fmt(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ReporterSubmitPage() {
  const navigate      = useNavigate()
  const { addReport } = useReporter()

  const [anonymous, setAnonymous]       = useState(true)
  const [name, setName]                 = useState('')
  const [email, setEmail]               = useState('')
  const [phone, setPhone]               = useState('')
  const [categoryId, setCategoryId]     = useState('')
  const [incidentDate, setIncidentDate] = useState('')
  const [location, setLocation]         = useState('')
  const [involved, setInvolved]         = useState('')
  const [description, setDescription]   = useState('')
  const [files, setFiles]               = useState([])
  const [categories, setCategories]     = useState([])
  const [catLoading, setCatLoading]     = useState(true)
  const [errors, setErrors]             = useState({})
  const [submitError, setSubmitError]   = useState('')
  const [submitting, setSubmitting]     = useState(false)

  useEffect(() => {
    getCategories()
      .then((r) => { setCategories(r.data); setCatLoading(false) })
      .catch(() => setCatLoading(false))
  }, [])

  function validate() {
    const e = {}
    if (!categoryId)             e.categoryId  = 'Please select a category.'
    if (!description.trim())     e.description = 'Please describe the incident.'
    if (description.length < 20) e.description = 'Description must be at least 20 characters.'
    if (!anonymous && !name.trim()) e.name     = 'Name is required for identified reports.'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                                 e.email       = 'Please enter a valid email address.'
    if (files.length > MAX_FILES) e.files      = `Maximum ${MAX_FILES} files allowed.`
    const fErr = validateFiles(files)
    if (fErr)                    e.files       = fErr
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setSubmitting(true)
    const fd = new FormData()
    fd.append('anonymous',   String(anonymous))
    fd.append('categoryId',  categoryId)
    fd.append('description', description)
    if (!anonymous && name)   fd.append('reporterName',     name)
    if (email)                fd.append('reporterEmail',    email)
    if (phone)                fd.append('reporterPhone',    phone)
    if (incidentDate)         fd.append('incidentDate',     incidentDate)
    if (location)             fd.append('incidentLocation', location)
    if (involved)             fd.append('peopleInvolved',   involved)
    files.forEach((f) => fd.append('files', f))
    try {
      const res = await submitReport(fd)
      const { caseReference, accessCode } = res.data
      const catLabel = categories.find((c) => String(c.id) === String(categoryId))?.label || ''
      addReport(caseReference, accessCode, catLabel)
      navigate('/reporter/submit/success', { state: { caseReference, accessCode } })
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data || ''
      setSubmitError(typeof msg === 'string' && msg ? msg : 'Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleFileChange(e) {
    setFiles(Array.from(e.target.files).slice(0, MAX_FILES))
    setErrors((prev) => ({ ...prev, files: undefined }))
  }

  return (
    <div className="rd-page">
      <div className="rd-page__header">
        <h2>Submit a New Report</h2>
        <p>All reports are handled with strict confidentiality by authorised university officers.</p>
      </div>

      <div className="rd-form-card">
        {submitError && (
          <div className="rd-alert rd-alert--danger" role="alert">
            <span>⚠️</span><div>{submitError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Reporting type */}
          <div className="rd-form-section">
            <h4 className="rd-form-section__title">Reporting Type</h4>
            <div className="rd-toggle-group" role="radiogroup">
              <label className={`rd-toggle-option ${anonymous ? 'rd-toggle-option--active' : ''}`}>
                <input type="radio" name="reportType" checked={anonymous} onChange={() => setAnonymous(true)} />
                <div>
                  <strong>🕵️ Anonymous</strong>
                  <small>Your identity will not be recorded</small>
                </div>
              </label>
              <label className={`rd-toggle-option ${!anonymous ? 'rd-toggle-option--active' : ''}`}>
                <input type="radio" name="reportType" checked={!anonymous} onChange={() => setAnonymous(false)} />
                <div>
                  <strong>👤 Identified</strong>
                  <small>Provide contact details for follow-up</small>
                </div>
              </label>
            </div>
          </div>

          {/* Contact info */}
          {!anonymous && (
            <div className="rd-form-section">
              <h4 className="rd-form-section__title">Your Contact Information</h4>
              <div className="rd-alert rd-alert--info">
                <span>ℹ️</span>
                <div>Your contact details are only used for case follow-up and not shared with the subject.</div>
              </div>
              <div className="rd-form-row">
                <div className="rd-form-group">
                  <label htmlFor="r-name">Full Name <span className="rd-required">*</span></label>
                  <input id="r-name" className={`rd-input ${errors.name ? 'rd-input--error' : ''}`}
                    value={name} onChange={(e) => setName(e.target.value)} maxLength={255} />
                  {errors.name && <p className="rd-field-error">{errors.name}</p>}
                </div>
                <div className="rd-form-group">
                  <label htmlFor="r-email">Email Address</label>
                  <input id="r-email" type="email" className={`rd-input ${errors.email ? 'rd-input--error' : ''}`}
                    value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
                  {errors.email && <p className="rd-field-error">{errors.email}</p>}
                </div>
              </div>
              <div className="rd-form-group" style={{ maxWidth: 300 }}>
                <label htmlFor="r-phone">Phone Number</label>
                <input id="r-phone" type="tel" className="rd-input"
                  value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={50} />
              </div>
            </div>
          )}

          {/* Incident details */}
          <div className="rd-form-section">
            <h4 className="rd-form-section__title">Incident Details</h4>
            <div className="rd-form-group">
              <label htmlFor="r-category">Category <span className="rd-required">*</span></label>
              {catLoading ? (
                <p className="rd-muted">Loading categories…</p>
              ) : (
                <select id="r-category"
                  className={`rd-input ${errors.categoryId ? 'rd-input--error' : ''}`}
                  value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">— Select a category —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              )}
              {errors.categoryId && <p className="rd-field-error">{errors.categoryId}</p>}
            </div>

            <div className="rd-form-row">
              <div className="rd-form-group">
                <label htmlFor="r-date">Date of Incident</label>
                <input id="r-date" type="date" className="rd-input"
                  value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="rd-form-group">
                <label htmlFor="r-location">Location of Incident</label>
                <input id="r-location" className="rd-input"
                  value={location} onChange={(e) => setLocation(e.target.value)}
                  maxLength={500} placeholder="e.g. Main Campus Library" />
              </div>
            </div>

            <div className="rd-form-group">
              <label htmlFor="r-involved">People Involved</label>
              <input id="r-involved" className="rd-input"
                value={involved} onChange={(e) => setInvolved(e.target.value)}
                maxLength={2000}
                placeholder="Names, roles, or descriptions (optional)" />
            </div>

            <div className="rd-form-group">
              <label htmlFor="r-desc">
                Description <span className="rd-required">*</span>
              </label>
              <textarea id="r-desc"
                className={`rd-input rd-textarea ${errors.description ? 'rd-input--error' : ''}`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={MAX_DESC}
                rows={7}
                placeholder="Provide a detailed description of the incident. Include what happened, when, where, and any other relevant information." />
              <div className="rd-char-count">{description.length} / {MAX_DESC}</div>
              {errors.description && <p className="rd-field-error">{errors.description}</p>}
            </div>
          </div>

          {/* Evidence */}
          <div className="rd-form-section">
            <h4 className="rd-form-section__title">Evidence Attachments <span className="rd-optional">(optional)</span></h4>
            <p className="rd-muted" style={{ marginBottom: 12 }}>
              You may attach up to {MAX_FILES} files (images, PDF, Word, text, MP4) up to {MAX_MB} MB each.
            </p>
            <label className="rd-file-upload">
              <input type="file" multiple accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.txt,.mp4"
                onChange={handleFileChange} style={{ display: 'none' }} />
              <span className="rd-file-upload__btn">📎 Choose Files</span>
              <span className="rd-file-upload__hint">
                {files.length === 0 ? 'No files chosen' : `${files.length} file(s) selected`}
              </span>
            </label>
            {errors.files && <p className="rd-field-error" style={{ marginTop: 6 }}>{errors.files}</p>}
            {files.length > 0 && (
              <ul className="rd-file-list">
                {files.map((f, i) => (
                  <li key={i} className="rd-file-item">
                    <span className="rd-file-item__name">📄 {f.name}</span>
                    <span className="rd-file-item__size">{fmt(f.size)}</span>
                    <button type="button" className="rd-btn rd-btn--ghost rd-btn--sm"
                      onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}>
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Privacy acknowledgement */}
          <div className="rd-alert rd-alert--warning">
            <span>🔒</span>
            <div>
              By submitting, you confirm that the information provided is accurate to
              the best of your knowledge. False reports may be subject to disciplinary
              action under university policy.
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="submit" className="rd-btn rd-btn--primary rd-btn--lg" disabled={submitting}>
              {submitting ? '⏳ Submitting…' : '📋 Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
