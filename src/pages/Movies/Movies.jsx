import useDiscoverMovies from '../../hooks/useDiscoverMovies'

import MovieGrid from '../../components/MovieGrid/MovieGrid'
import MovieCardSkeleton from '../../components/MovieCardSkeleton/MovieCardSkeleton'
import ErrorState from '../../components/ErrorState/ErrorState'
import Pagination from '../../components/Pagination/Pagination'

import './Movies.css'

function Movies() {
  const {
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
  } = useDiscoverMovies()

  return (
    <main className='page-container'>
      <section className='movies-page'>
        <div className='movies-page__header'>
          <div>
            <span className='movies-page__eyebrow'>THE COLLECTION</span>

            <h1 className='movies-page__title'>Explore Movies</h1>

            <p className='movies-page__description'>
              Discover exceptional films, explore genres and find your next
              favorite.
            </p>
          </div>
        </div>

        <div className='movies-page__controls'>
          <div className='movies-page__genre'>
            <label htmlFor='genre-filter'>Genre</label>

            <select
              id='genre-filter'
              value={genreId}
              onChange={(event) => handleGenreChange(event.target.value)}
            >
              <option value=''>All Genres</option>

              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>

          <div className='movies-page__sort'>
            <label htmlFor='movie-sort'>Sort by</label>

            <select
              id='movie-sort'
              value={sortBy}
              onChange={(event) => handleSortChange(event.target.value)}
            >
              <option value='popularity.desc'>Most Popular</option>
              <option value='vote_count.desc'>Most Reviewed</option>
              <option value='vote_average.desc'>Dreibach™ Rating</option>
              <option value='primary_release_date.desc'>Newest First</option>
            </select>
          </div>
        </div>

        <div className='movies-page__results'>
          <div className='movies-page__results-header'>
            <h2 className='movies-page__results-title'>
              {genreId
                ? genres.find((genre) => String(genre.id) === genreId)?.name
                : 'All Movies'}
            </h2>

            {!isLoading && !error && (
              <span className='movies-page__results-count'>
                {movies.length} movies
              </span>
            )}
          </div>

          {isLoading && (
            <div className='movie-grid' aria-label='Loading movies'>
              {Array.from({ length: 6 }, (_, index) => (
                <MovieCardSkeleton key={index} />
              ))}
            </div>
          )}

          {error && <ErrorState message={error} onRetry={retry} />}

          {!isLoading && !error && (
            <>
              {movies.length > 0 ? (
                <MovieGrid movies={movies} />
              ) : (
                <p className='movies-page__empty'>
                  No movies found for this selection.
                </p>
              )}
            </>
          )}

          {!isLoading && !error && movies.length > 0 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          )}
        </div>
      </section>
    </main>
  )
}

export default Movies
