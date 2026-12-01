import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router'
import { ChevronLeft, BookmarkPlus, BookmarkCheck } from 'lucide-react'

import { useWatchlist } from '../../context/WatchlistContext'

import {
  getTVDetails,
  normalizeTVDetails,
  getTVSeasonDetails,
  normalizeTVSeason,
} from '../../services/tvService'

import TVCreators from '../../components/TVCreators/TVCreators'
import TVCast from '../../components/TVCast/TVCast'
import TVCrew from '../../components/TVCrew/TVCrew'
import TVSeasons from '../../components/TVSeasons/TVSeasons'

import './TVDetails.css'

function TVDetails() {
  const { tvId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist()

  const [show, setShow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  const [selectedSeason, setSelectedSeason] = useState(null)
  const [seasonData, setSeasonData] = useState(null)
  const [seasonLoading, setSeasonLoading] = useState(false)
  const [seasonError, setSeasonError] = useState(null)
  const [seasonRetryCount, setSeasonRetryCount] = useState(0)

  const showSaved = show ? isInWatchlist(show.id, 'tv') : false

  function handleWatchlistToggle() {
    if (showSaved) {
      removeFromWatchlist(show.id, 'tv')
      return
    }

    addToWatchlist({
      id: show.id,
      title: show.title,
      year: show.firstAirDate ? show.firstAirDate.slice(0, 4) : 'Unknown',
      poster: show.poster,
      rating: show.rating,
      mediaType: 'tv',
    })
  }

  function handleBack() {
    if (location.state?.fromDreibach) {
      navigate(-1)
    } else {
      navigate('/tv-shows')
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    async function fetchTVDetails() {
      try {
        setLoading(true)
        setError(null)

        const data = await getTVDetails(tvId, {
          signal: controller.signal,
        })

        const normalizedShow = normalizeTVDetails(data)

        setShow(normalizedShow)

        const firstSeason = normalizedShow.seasons.find(
          (season) => season.seasonNumber > 0,
        )

        setSelectedSeason(firstSeason?.seasonNumber ?? null)
      } catch (error) {
        if (error.name === 'AbortError' || controller.signal.aborted) {
          return
        }

        console.error('TV Details request failed:', error)

        setError(error.message || 'Something went wrong')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchTVDetails()

    return () => controller.abort()
  }, [tvId, retryCount])

  useEffect(() => {
    if (!show || String(show.id) !== tvId || selectedSeason === null) {
      return
    }

    const controller = new AbortController()

    async function fetchSeason() {
      try {
        setSeasonLoading(true)
        setSeasonError(null)
        setSeasonData(null)

        const data = await getTVSeasonDetails(tvId, selectedSeason, {
          signal: controller.signal,
        })

        setSeasonData(normalizeTVSeason(data))
      } catch (error) {
        if (error.name === 'AbortError' || controller.signal.aborted) {
          return
        }

        console.error('TV Season request failed:', error)

        setSeasonError(error.message || 'Something went wrong')
      } finally {
        if (!controller.signal.aborted) {
          setSeasonLoading(false)
        }
      }
    }

    fetchSeason()

    return () => controller.abort()
  }, [tvId, show, selectedSeason, seasonRetryCount])

  if (loading) {
    return (
      <main className='tv-details'>
        <button
          className='tv-details__back'
          type='button'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ChevronLeft size={24} strokeWidth={1.8} />
        </button>

        <div className='tv-details__loading' role='status'>
          <div className='tv-details__spinner' />
          <p>Loading TV show details...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className='tv-details'>
        <button
          className='tv-details__back'
          type='button'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ChevronLeft size={24} strokeWidth={1.8} />
        </button>

        <div className='tv-details__error' role='alert'>
          <h2>Something went wrong</h2>
          <p>{error}</p>

          <button
            className='tv-details__retry'
            type='button'
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className='tv-details'>
      <section className='tv-hero'>
        <button
          className='tv-details__back'
          type='button'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ChevronLeft size={24} strokeWidth={1.8} />
        </button>

        <div
          className='tv-hero__backdrop'
          style={{
            backgroundImage: show.backdrop ? `url(${show.backdrop})` : 'none',
          }}
        />

        <div className='tv-hero__overlay' />

        <div className='tv-hero__content'>
          <div className='tv-hero__poster'>
            {show.poster && (
              <img src={show.poster} alt={`${show.title} poster`} />
            )}
          </div>

          <div className='tv-hero__info'>
            <p className='tv-hero__eyebrow'>TV SERIES DETAILS</p>

            <h1>{show.title}</h1>

            {show.tagline && <p className='tv-hero__tagline'>{show.tagline}</p>}

            <p className='tv-hero__overview'>
              {show.overview || 'No overview available.'}
            </p>
          </div>
        </div>
      </section>

      <section className='tv-metadata'>
        <div className='tv-metadata__item'>
          <span>First Aired</span>
          <strong>{show.firstAirDate || 'Unknown'}</strong>
        </div>

        <div className='tv-metadata__item'>
          <span>Last Aired</span>
          <strong>{show.lastAirDate || 'Unknown'}</strong>
        </div>

        <div className='tv-metadata__item'>
          <span>Rating</span>
          <strong>
            {show.rating ? `${show.rating.toFixed(1)} / 10` : 'N/A'}
          </strong>
        </div>

        <div className='tv-metadata__item'>
          <span>Seasons</span>
          <strong>{show.numberOfSeasons}</strong>
        </div>

        <div className='tv-metadata__item'>
          <span>Episodes</span>
          <strong>{show.numberOfEpisodes}</strong>
        </div>

        <div className='tv-metadata__item'>
          <span>Status</span>
          <strong>{show.status || 'Unknown'}</strong>
        </div>
      </section>

      <section className='tv-details__actions'>
        <button
          className='action-button'
          type='button'
          onClick={handleWatchlistToggle}
          aria-pressed={showSaved}
        >
          {showSaved ? <BookmarkCheck size={18} /> : <BookmarkPlus size={18} />}

          {showSaved ? 'In Watchlist' : 'Add to Watchlist'}
        </button>
      </section>

      <section className='tv-genres'>
        <h2>Genres</h2>

        <div className='tv-genres__list'>
          {show.genres.map((genre) => (
            <span className='tv-genres__tag' key={genre}>
              {genre}
            </span>
          ))}
        </div>
      </section>

      {show.networks.length > 0 && (
        <section className='tv-networks'>
          <h2>Networks</h2>

          <div className='tv-networks__list'>
            {show.networks.map((network) => (
              <article className='tv-networks__card' key={network.id}>
                {network.logo ? (
                  <img
                    src={network.logo}
                    alt={network.name}
                    loading='lazy'
                    decoding='async'
                  />
                ) : (
                  <span>{network.name}</span>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <TVCreators creators={show.creators} />
      <TVCast cast={show.cast} />
      <TVCrew crew={show.crew} />

      <TVSeasons
        seasons={show.seasons}
        selectedSeason={selectedSeason}
        onSeasonChange={setSelectedSeason}
        seasonData={seasonData}
        seasonLoading={seasonLoading}
        seasonError={seasonError}
        onRetry={() => setSeasonRetryCount((previous) => previous + 1)}
      />
    </main>
  )
}

export default TVDetails
