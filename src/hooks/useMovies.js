import { useEffect, useState } from 'react'
import { fetchMovies } from '../services/cinemeta.js'

export function useMovies(query = '') {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const data = await fetchMovies(query, controller.signal)
        if (!controller.signal.aborted) setResult({ data, query, attempt })
      } catch {
        if (!controller.signal.aborted) setResult({ data: [], query, attempt, error: true })
      }
    }, query ? 320 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, query])

  const current = result?.query === query && result.attempt === attempt
  return {
    data: current ? result.data : [],
    loading: !current,
    error: current && result.error,
    retry: () => setAttempt(n => n + 1),
  }
}
