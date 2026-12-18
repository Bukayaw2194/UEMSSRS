/**
 * Fetches live backend status for every report stored locally.
 * Returns { statuses, loading, error, refresh }.
 *
 * statuses: Map<caseReference, ReportStatusView | { _error: string }>
 */
import { useState, useEffect, useCallback } from 'react'
import { fetchReportStatus } from '../reporterApi'

export function useReportStatuses(storedReports) {
  const [statuses, setStatuses]   = useState({})
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)

  const fetch = useCallback(async () => {
    if (!storedReports || storedReports.length === 0) {
      setStatuses({})
      return
    }
    setLoading(true)
    setError(null)

    const results = await Promise.allSettled(
      storedReports.map((r) =>
        fetchReportStatus(r.caseReference, r.accessCode)
          .then((res) => ({ caseReference: r.caseReference, data: res.data }))
      )
    )

    const map = {}
    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        map[result.value.caseReference] = result.value.data
      } else {
        // Extract the caseReference from the promise index — we need it
        // from the original array since the rejected promise lost it.
        const idx = results.indexOf(result)
        const ref = storedReports[idx]?.caseReference
        if (ref) {
          map[ref] = { _error: 'Unable to load status' }
        }
      }
    })

    setStatuses(map)
    setLoading(false)
  }, [storedReports])

  useEffect(() => {
    fetch()
  }, [fetch])

  return { statuses, loading, error, refresh: fetch }
}
