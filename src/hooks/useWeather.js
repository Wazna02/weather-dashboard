import { useCallback, useEffect, useRef, useState } from 'react'
import { getReport, isCancelled } from '../api.js'

const STALE_AFTER = 10 * 60 * 1000

/**
 * Loads the report for a place. `load` takes a function that finds the place,
 * so looking up a city and fetching its weather count as one request. Starting
 * a new one cancels the last, so a slow reply can't replace a newer one.
 */
export function useWeather() {
  const [report, setReport] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const active = useRef(null)

  const load = useCallback(async (findPlace) => {
    active.current?.abort()
    const controller = new AbortController()
    active.current = controller
    const { signal } = controller
    setLoading(true)
    setError(null)
    try {
      const place = await findPlace(signal)
      const next = await getReport(place, signal)
      if (signal.aborted) return null
      setReport(next)
      return next
    } catch (err) {
      if (!signal.aborted && !isCancelled(err)) setError(err.message)
      return null
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }, [])

  const refresh = useCallback(() => {
    if (report) load(async () => report.place)
  }, [report, load])

  useEffect(() => () => active.current?.abort(), [])

  // Coming back to a tab left open for a while should not show old weather.
  useEffect(() => {
    function onVisible() {
      if (!document.hidden && report && Date.now() - report.fetchedAt > STALE_AFTER) refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [report, refresh])

  return { report, error, loading, load, refresh }
}
