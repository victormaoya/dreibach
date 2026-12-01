import { useEffect, useState } from 'react';
import { getHeroRecommendations } from '../services/heroService'
import { Signal } from 'lucide-react'

const SESSION_KEY = 'dreibach-hero-recommendations'

function useHeroRecommendations() {
  const [recommendations, setRecommendations] = useState(() => {
    try {
      const cached = sessionStorage.getItem(SESSION_KEY)
      return cached ? JSON.parse(cached) : []
    } catch {
      return []
    }
  })

  const [isLoading, setIsLoading] = useState(recommendations.length === 0)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (recommendations.length === 9) return

    const controller = new AbortController()

    async function fetchRecommendations() {
      setIsLoading(true)
      setError(null)

      try {
        const results = await getHeroRecommendations({
          signal: controller.signal,
        })

        if (results.length !== 8) {
          throw new Error('Unable to load featured recommendations')
        }

        sessionStorage.setItem(SESSION_KEY, JSON.stringify(results))
        setRecommendations(results)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message || 'Unable to load recommendations')
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchRecommendations()

    return () => controller.abort()
  }, [recommendations.length])

  return {
    recommendations,
    isLoading,
    error,
  }
}

export default useHeroRecommendations