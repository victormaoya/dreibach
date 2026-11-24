import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  getTVGenres,
  getDiscoverTVPool,
  normalizeTVShows,
} from '../services/tvService'

function useDiscoverTVShows() {
  const [searchParams, setSearchParams] = useSearchParams()

  const requestedPage = Number(searchParams.get('page'))

  const page = Number.isFinite(requestedPage)
    ? Math.max(1, Math.floor(requestedPage))
    : 1

  const genreId = searchParams.get('genre') || ''
  const sortBy = searchParams.get('sort') || 'popularity.desc'

  const [candidateShows, setCandidateShows] = useState([])
  const [genres, setGenres] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalPages, setTotalPages] = useState(1)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchShows() {
      try {
        setIsLoading(true)
        setError(null)

        const [tvGenres, tvData] = await Promise.all([
          getTVGenres({ signal: controller.signal }),
          getDiscoverTVPool({
            genreId,
            pages: 10,
            signal: controller.signal,
          }),
        ])

        const normalizedShows = normalizeTVShows(tvData.results, tvGenres)

        setCandidateShows(normalizedShows)
        setGenres(tvGenres)
        setTotalPages(Math.max(1, Math.ceil(normalizedShows.length / 20)))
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

    fetchShows()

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

  const rankedShows = useMemo(() => {
    const sortedShows = [...candidateShows]

    if (sortBy === 'vote_count.desc') {
      return sortedShows.sort((a, b) => b.voteCount - a.voteCount)
    }

    if (sortBy === 'vote_average.desc') {
      return sortedShows.sort((a, b) => b.weightedRating - a.weightedRating)
    }

    return sortedShows.sort((a, b) => b.popularity - a.popularity)
  }, [candidateShows, sortBy])

  const shows = useMemo(() => {
    const startIndex = (page - 1) * 20

    return rankedShows.slice(startIndex, startIndex + 20)
  }, [rankedShows, page])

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
    shows,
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

export default useDiscoverTVShows
