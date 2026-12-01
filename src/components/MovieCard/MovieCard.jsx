import { Link } from 'react-router'
import { BookmarkPlus, BookmarkCheck, Star, Film, Tv } from 'lucide-react'

import { useWatchlist } from '../../context/WatchlistContext'

import './MovieCard.css'

function MovieCard({ movie, mediaType = 'movie' }) {
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist()

  const isTV = mediaType === 'tv'
  const mediaLabel = isTV ? 'TV show' : 'movie'
  const detailPath = isTV ? `/tv-shows/${movie.id}` : `/movies/${movie.id}`

  const isSaved = isInWatchlist(movie.id, mediaType)

  function handleBookmark() {
    if (isSaved) {
      removeFromWatchlist(movie.id, mediaType)
    } else {
      addToWatchlist({ ...movie, mediaType })
    }
  }

  return (
    <article className='movie-card'>
      {/* Poster */}
      <div className='movie-card__poster-wrapper'>
        <Link
          to={detailPath}
          className='movie-card__link'
          state={{ fromDreibach: true }}
        >
          {movie.poster ? (
            <img
              className='movie-card__poster'
              src={movie.poster}
              alt={`${movie.title} ${mediaLabel} poster`}
              loading='lazy'
              decoding='async'
            />
          ) : (
            <div className='movie-card__poster-fallback'>
              {isTV ? (
                <Tv size={36} strokeWidth={1.5} />
              ) : (
                <Film size={36} strokeWidth={1.5} />
              )}
              <span>{movie.title}</span>
            </div>
          )}
        </Link>

        {/* Rating */}
        <div className='movie-card__rating'>
          <Star
            className='movie-card__rating-star'
            size={14}
            fill='none'
            strokeWidth={1.8}
          />
          <span className='movie-card__rating-value'>
            {movie.rating.toFixed(1)}
          </span>
        </div>

        {/* Bookmark */}
        <button
          className={`movie-card__bookmark ${
            isSaved ? 'movie-card__bookmark--saved' : ''
          }`}
          type='button'
          onClick={handleBookmark}
          aria-label={
            isSaved
              ? `Remove ${movie.title} from watchlist`
              : `Add ${movie.title} to watchlist`
          }
          aria-pressed={isSaved}
        >
          {isSaved ? <BookmarkCheck size={26} /> : <BookmarkPlus size={26} />}
        </button>
      </div>

      {/* Media Information */}
      <Link
        to={detailPath}
        className='movie-card__link'
        state={{ fromDreibach: true }}
      >
        <div className='movie-card__info'>
          <h3 className='movie-card__title'>{movie.title}</h3>

          <div className='movie-card__metadata'>
            <span>{movie.year}</span>
            <span className='movie-card__separator'>•</span>
            <span>{movie.genre}</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

export default MovieCard
