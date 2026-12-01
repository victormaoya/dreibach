import { useEffect, useState } from 'react'

import {
  getTrendingMedia,
  normalizeMediaResults,
} from '../services/movieService'

function useTrendingMedia(enabled) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()

    async function fetchTrending() {
      setLoading(true)
      setError(null)

      try {
        const data = await getTrendingMedia({
          signal: controller.signal,
        })

        setResults(normalizeMediaResults(data.results))
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message || 'Unable to load trending media')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchTrending()

    return () => controller.abort()
  }, [enabled])

  return { results, loading, error }
}

export default useTrendingMedia