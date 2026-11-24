import useDiscoverTVShows from '../../hooks/useDiscoverTVShows'

import MovieGrid from '../../components/MovieGrid/MovieGrid'
import MovieCardSkeleton from '../../components/MovieCardSkeleton/MovieCardSkeleton'
import ErrorState from '../../components/ErrorState/ErrorState'
import Pagination from '../../components/Pagination/Pagination'

import './TVShows.css'

function TVShows() {
  const {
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
  } = useDiscoverTVShows()

  return (
    <main className='page-container'>
      <section className='tv-shows-page'>
        <div className='tv-shows-page__header'>
          <div>
            <span className='tv-shows-page__eyebrow'>THE COLLECTION</span>

            <h1 className='tv-shows-page__title'>Explore TV Shows</h1>

            <p className='tv-shows-page__description'>
              Discover exceptional television, explore genres and find your next
              great series.
            </p>
          </div>
        </div>

        <div className='tv-shows-page__controls'>
          <div className='tv-shows-page__genre'>
            <label htmlFor='tv-genre-filter'>Genre</label>

            <select
              id='tv-genre-filter'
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

          <div className='tv-shows-page__sort'>
            <label htmlFor='tv-show-sort'>Sort by</label>

            <select
              id='tv-show-sort'
              value={sortBy}
              onChange={(event) => handleSortChange(event.target.value)}
            >
              <option value='popularity.desc'>Most Popular</option>
              <option value='vote_count.desc'>Most Reviewed</option>
              <option value='vote_average.desc'>Dreibach™ Rating</option>
            </select>
          </div>
        </div>

        <div className='tv-shows-page__results'>
          <div className='tv-shows-page__results-header'>
            <h2 className='tv-shows-page__results-title'>
              {genreId
                ? genres.find((genre) => String(genre.id) === genreId)?.name
                : 'All TV Shows'}
            </h2>

            {!isLoading && !error && (
              <span className='tv-shows-page__results-count'>
                {shows.length} shows
              </span>
            )}
          </div>

          {isLoading && (
            <div className='movie-grid' aria-label='Loading TV Shows'>
              {Array.from({ length: 6 }, (_, index) => (
                <MovieCardSkeleton key={index} />
              ))}
            </div>
          )}

          {error && <ErrorState message={error} onRetry={retry} />}

          {!isLoading && !error && (
            <>
              {shows.length > 0 ? (
                <MovieGrid movies={shows} mediaType='tv' />
              ) : (
                <p className='tv-shows-page__empty'>
                  No TV shows found for this selection.
                </p>
              )}
            </>
          )}
        </div>

        {!isLoading && !error && shows.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPrevious={goToPreviousPage}
            onNext={goToNextPage}
          />
        )}
      </section>
    </main>
  )
}

export default TVShows
