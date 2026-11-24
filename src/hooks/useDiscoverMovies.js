import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  getMovieGenres,
  getDiscoverMoviePool,
  normalizeMovies,
} from '../services/movieService'

function useDiscoverMovies() {
  const [searchParams, setSearchParams] = useSearchParams()

  const requestedPage = Number(searchParams.get('page'))

  const page = Number.isFinite(requestedPage)
    ? Math.max(1, Math.floor(requestedPage))
    : 1

  const genreId = searchParams.get('genre') || ''
  const sortBy = searchParams.get('sort') || 'popularity.desc'

  const [candidateMovies, setCandidateMovies] = useState([])
  const [genres, setGenres] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalPages, setTotalPages] = useState(1)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchMovies() {
      try {
        setIsLoading(true)
        setError(null)

        const [movieGenres, movieData] = await Promise.all([
          getMovieGenres({ signal: controller.signal }),
          getDiscoverMoviePool({
            genreId,
            pages: 10,
            signal: controller.signal,
          }),
        ])

        const normalizedMovies = normalizeMovies(movieData.results, movieGenres)

        setCandidateMovies(normalizedMovies)
        setGenres(movieGenres)
        setTotalPages(Math.max(1, Math.ceil(normalizedMovies.length / 20)))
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
  }, [genreId, retryCount])

  useEffect(() => {
    if (!isLoading && page > totalPages) {
      const params = new URLSearchParams(searchParams)

      params.set('page', String(totalPages))
      setSearchParams(params, { replace: true })
    }
  }, [isLoading, page, totalPages, searchParams, setSearchParams])

  const rankedMovies = useMemo(() => {
    const sortedMovies = [...candidateMovies]

    if (sortBy === 'vote_count.desc') {
      return sortedMovies.sort((a, b) => b.voteCount - a.voteCount)
    }

    if (sortBy === 'vote_average.desc') {
      return sortedMovies.sort((a, b) => b.weightedRating - a.weightedRating)
    }

    if (sortBy === 'primary_release_date.desc') {
      return sortedMovies.sort((a, b) =>
        (b.releaseDate || '').localeCompare(a.releaseDate || ''),
      )
    }

    return sortedMovies.sort((a, b) => b.popularity - a.popularity)
  }, [candidateMovies, sortBy])

  const movies = useMemo(() => {
    const startIndex = (page - 1) * 20

    return rankedMovies.slice(startIndex, startIndex + 20)
  }, [rankedMovies, page])

  function retry() {
    setRetryCount((previous) => previous + 1)
  }

  function updateFilters(key, value) {
    const params = new URLSearchParams(searchParams)

    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    params.delete('page')

    setSearchParams(params)
  }

  function handleGenreChange(genreId) {
    updateFilters('genre', genreId)
  }

  function handleSortChange(sortBy) {
    updateFilters('sort', sortBy)
  }

  function goToNextPage() {
    const nextPage = Math.min(page + 1, totalPages)
    const params = new URLSearchParams(searchParams)

    params.set('page', String(nextPage))
    setSearchParams(params)
  }

  function goToPreviousPage() {
    const previousPage = Math.max(page - 1, 1)
    const params = new URLSearchParams(searchParams)

    if (previousPage === 1) {
      params.delete('page')
    } else {
      params.set('page', String(previousPage))
    }

    setSearchParams(params)
  }

  return {
    movies,
    genres,
    isLoading,
    error,
    retry,
    page,
    totalPages,
    genreId,
    sortBy,
    handleGenreChange,
    handleSortChange,
    goToNextPage,
    goToPreviousPage,
  }
}

export default useDiscoverMovies
