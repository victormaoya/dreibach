import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router'
import {
  ChevronLeft,
  BookmarkPlus,
  BookmarkCheck
} from 'lucide-react'

import { getMovieDetails } from '../../services/movieService'
import { useWatchlist } from '../../context/WatchlistContext'

import './MovieDetails.css'

function MovieDetails() {
  const navigate = useNavigate()
  const location = useLocation()
  const { movieId } = useParams()
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist()

  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  const movieSaved = movie ? isInWatchlist(movie.id, 'movie') : false

  function handleWatchlistToggle() {
    if (movieSaved) {
      removeFromWatchlist(movie.id, 'movie')
      return
    }

    addToWatchlist({
      id: movie.id,
      title: movie.title,
      year: movie.year,
      poster: movie.poster,
      rating: movie.rating,
      mediaType: 'movie',
    })
  }

  function handleBack() {
    if (location.state?.fromDreibach) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    async function fetchMovie() {
      try {
        setLoading(true)
        setError(null)

        const data = await getMovieDetails(movieId, {
          signal: controller.signal,
        })

        setMovie(data)
      } catch (error) {
        if (error.name === 'AbortError' || controller.signal.aborted) {
          return
        }

        console.error('Movie details request failed:', error)

        setError(error.message || 'Something went wrong')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchMovie()

    return () => controller.abort()
  }, [movieId, retryCount])

  if (loading) {
    return (
      <main className='movie-details'>
        <button
          className='movie-details__back'
          type='button'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ChevronLeft size={24} strokeWidth={1.8} />
        </button>
        <div className='movie-details__loading'>
          <div className='movie-details__spinner' />
          <p>Loading movie details...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className='movie-details'>
        <button
          className='movie-details__back'
          type='button'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ChevronLeft size={24} strokeWidth={1.8} />
        </button>
        <div className='movie-details__error'>
          <h2>Something went wrong</h2>
          <p>{error}</p>

          <button
            className='movie-details__retry'
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className='movie-details'>
      <section className='movie-hero'>
        <button
          className='movie-details__back'
          type='button'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ChevronLeft size={24} strokeWidth={1.8} />
        </button>
        <div
          className='movie-hero__backdrop'
          style={{
            backgroundImage: movie.backdrop ? `url(${movie.backdrop})` : 'none',
          }}
        />

        <div className='movie-hero__overlay' />

        <div className='movie-hero__content'>
          <div className='movie-hero__poster'>
            {movie.poster && (
              <img src={movie.poster} alt={`${movie.title} poster`} />
            )}
          </div>

          <div className='movie-hero__info'>
            <p className='movie-hero__eyebrow'>MOVIE DETAILS</p>

            <h1>{movie.title}</h1>

            {movie.tagline && (
              <p className='movie-hero__tagline'>{movie.tagline}</p>
            )}

            <p className='movie-hero__overview'>{movie.overview}</p>
          </div>
        </div>
      </section>
      <section className='movie-metadata'>
        <div className='movie-metadata__item'>
          <span>Release Year</span>
          <strong>{movie.year}</strong>
        </div>

        <div className='movie-metadata__item'>
          <span>Rating</span>
          <strong>
            {movie.rating ? `${movie.rating.toFixed(1)} / 10` : 'N/A'}
          </strong>
        </div>

        <div className='movie-metadata__item'>
          <span>Runtime</span>
          <strong>{movie.runtime ? `${movie.runtime} min` : 'Unknown'}</strong>
        </div>

        <div className='movie-metadata__item'>
          <span>Status</span>
          <strong>{movie.status || 'Unknown'}</strong>
        </div>
      </section>

      <section className='movie-details__actions'>
        <button
          className='action-button'
          type='button'
          onClick={handleWatchlistToggle}
          aria-pressed={movieSaved}
        >
          {movieSaved ? (
            <BookmarkCheck size={18} />
          ) : (
            <BookmarkPlus size={18} />
          )}

          {movieSaved ? 'In Watchlist' : 'Add to Watchlist'}
        </button>
      </section>

      <section className='movie-genres'>
        <h2>Genres</h2>

        <div className='movie-genres__list'>
          {movie.genres.map((genre) => (
            <span className='movie-genres__tag' key={genre}>
              {genre}
            </span>
          ))}
        </div>
      </section>

      <section className='movie-credits'>
        <div className='movie-credits__director'>
          <span>Directed by</span>
          <strong>{movie.director}</strong>
        </div>

        <div className='movie-cast'>
          <div className='movie-cast__header'>
            <h2>Cast</h2>
          </div>

          <div className='movie-cast__list'>
            {movie.cast.map((person) => (
              <article className='movie-cast__card' key={person.id}>
                <div className='movie-cast__image'>
                  {person.profile ? (
                    <img
                      src={person.profile}
                      alt={person.name}
                      loading='lazy'
                      decoding='async'
                    />
                  ) : (
                    <span>{person.name.charAt(0)}</span>
                  )}
                </div>

                <div className='movie-cast__info'>
                  <strong>{person.name}</strong>
                  <span>{person.character}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default MovieDetails
