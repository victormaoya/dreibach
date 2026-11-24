import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  getMovieGenres,
  getTrendingMovies,
  normalizeMovies
} from '../services/movieService'

function useMovies() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Math.max(
    1,
    Number(searchParams.get('page')) || 1
  )

  const [movies, setMovies] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const [totalPages, setTotalPages] = useState(1)
  const [retryCount, setRetryCount] = useState(0)

  const [loadedPage, setLoadedPage] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchMovies() {
      try {
        setIsLoading(true)
        setError(null)

        const [genres, movieData] = await Promise.all([
          getMovieGenres({ signal: controller.signal }),
          getTrendingMovies({
            page,
            signal: controller.signal
          })
        ])

        const normalizedMovies = normalizeMovies(
          movieData.results,
          genres
        )

        setMovies(normalizedMovies)
        setTotalPages(movieData.total_pages)
        setLoadedPage(page)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchMovies()

    return () => {
      controller.abort()
    }
  }, [page, retryCount])

  function retry() {
    setRetryCount((previous) => previous + 1)
  }

  function goToNextPage() {
    const nextPage = Math.min(page + 1, totalPages)
    const params = new URLSearchParams(searchParams)

    params.set('page', String(nextPage))
    setSearchParams(params, {
      state: { scrollTarget: 'trending' }
    })
  }

  function goToPreviousPage() {
    const previousPage = Math.max(page - 1, 1)
    const params = new URLSearchParams(searchParams)

    if (previousPage === 1) {
      params.delete('page')
    } else {
      params.set('page', String(previousPage))
    }

    setSearchParams(params, {
      state: { scrollTarget: 'trending' }
    })
  }

  return {
    movies,
    isLoading,
    loadedPage,
    error,
    retry,
    page,
    totalPages,
    goToNextPage,
    goToPreviousPage
  }
}

export default useMovies