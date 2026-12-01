import { useEffect, useState } from 'react'

import { searchMedia, normalizeMediaResults } from '../services/movieService'

function useMediaSearch(query) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const trimmedQuery = query.trim()

    if (trimmedQuery.length < 2) {
      setResults([])
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()

    const timeoutId = setTimeout(async () => {
      try {
        const data = await searchMedia(trimmedQuery, {
          signal: controller.signal,
        })

        setResults(normalizeMediaResults(data.results))
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message || 'Something went wrong')
          setResults([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 350)

    setResults([])
    setLoading(true)
    setError(null)

    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query])

  return { results, loading, error }
}

export default useMediaSearch
