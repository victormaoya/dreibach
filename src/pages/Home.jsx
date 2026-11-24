import { useEffect } from 'react'
import { Link, useLocation, useNavigationType } from 'react-router'

import Hero from '../components/Hero/Hero'
import MovieGrid from '../components/MovieGrid/MovieGrid'
import useMovies from '../hooks/useMovies'
import MovieCardSkeleton from '../components/MovieCardSkeleton/MovieCardSkeleton'
import ErrorState from '../components/ErrorState/ErrorState'
import Pagination from '../components/Pagination/Pagination'

function Home() {
  const {
    movies,
    isLoading,
    error,
    loadedPage,
    retry,
    page,
    totalPages,
    goToNextPage,
    goToPreviousPage,
  } = useMovies()

  const location = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== 'PUSH') return
    if (location.state?.scrollTarget !== 'trending') return
    if (isLoading || error || loadedPage !== page) return

    const frame = requestAnimationFrame(() => {
      const trendingSection = document.querySelector(
        '[data-scroll-target="trending"]'
      )

      if (!trendingSection) return

      const top =
        trendingSection.getBoundingClientRect().top + window.scrollY

      window.scrollTo({
        top: Math.max(0, top - 24),
        behavior: 'smooth'
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [
    isLoading,
    error,
    loadedPage,
    page,
    location.key,
    location.state,
    navigationType
  ])

  return (
    <>
      <Hero />

      <section
        className='section page-container'
        data-scroll-target='trending'
      >
        <div className='section__header'>
          <div>
            <h2 className='section__title'>Trending Now</h2>

            <p className='section__description'>
              Discover what's capturing everyone's attention
            </p>
          </div>

          <Link to='/movies' className='section__link'>
            Explore all
            <span aria-hidden='true'>→</span>
          </Link>
        </div>

        {isLoading && (
          <div className='movie-grid' aria-label='Loading movies'>
            {Array.from({ length: 6 }, (_, index) => (
              <MovieCardSkeleton key={index} />
            ))}
          </div>
        )}

        {error && <ErrorState message={error} onRetry={retry} />}

        {!isLoading && !error && <MovieGrid movies={movies} />}

        {!isLoading && !error && movies.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPrevious={goToPreviousPage}
            onNext={goToNextPage}
          />
        )}
      </section>
    </>
  )
}

export default Home
