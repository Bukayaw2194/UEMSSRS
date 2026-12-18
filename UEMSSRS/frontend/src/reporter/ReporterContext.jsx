/**
 * ReporterContext — manages the reporter's local session.
 *
 * Since reporters have no server-side accounts, we persist their submitted
 * reports (caseReference + accessCode + alias) in localStorage.  On each
 * dashboard load we re-fetch live status from the backend for each entry.
 */
import React, { createContext, useContext, useState, useCallback } from 'react'

const STORAGE_KEY = 'uemssrs_reporter_reports'

const ReporterContext = createContext(null)

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
}

export function ReporterProvider({ children }) {
  const [storedReports, setStoredReports] = useState(loadStored)

  /** Add a newly submitted report to the local registry. */
  const addReport = useCallback((caseReference, accessCode, categoryLabel) => {
    setStoredReports((prev) => {
      const updated = [
        { caseReference, accessCode, categoryLabel, savedAt: new Date().toISOString() },
        ...prev.filter((r) => r.caseReference !== caseReference),
      ]
      persist(updated)
      return updated
    })
  }, [])

  /** Remove a report from the local registry (forget it). */
  const removeReport = useCallback((caseReference) => {
    setStoredReports((prev) => {
      const updated = prev.filter((r) => r.caseReference !== caseReference)
      persist(updated)
      return updated
    })
  }, [])

  /** Clear all stored reports (e.g. on explicit sign-out). */
  const clearAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setStoredReports([])
  }, [])

  return (
    <ReporterContext.Provider value={{ storedReports, addReport, removeReport, clearAll }}>
      {children}
    </ReporterContext.Provider>
  )
}

export function useReporter() {
  return useContext(ReporterContext)
}
