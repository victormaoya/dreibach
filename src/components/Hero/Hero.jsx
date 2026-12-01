import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Play, Info, Star, ChevronLeft, ChevronRight } from 'lucide-react'

import useHeroRecommendations from '../../hooks/useHeroRecommendations'
import { getMovieVideos } from '../../services/movieService'
import { getTVShowVideos } from '../../services/tvService'
import { selectTrailer } from '../../services/heroService'
import './Hero.css'

function Hero() {
  const { recommendations, isLoading, error } = useHeroRecommendations()

  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [controlsRevealed, setControlsRevealed] = useState(false)

  useEffect(() => {
    if (isHovered || isFocused || recommendations.length < 2) return

    const timeoutId = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % recommendations.length)
    }, 7000)

    return () => window.clearTimeout(timeoutId)
  }, [activeIndex, isHovered, isFocused, recommendations.length])

  const activeItem = recommendations[activeIndex]

  function showPrevious() {
    setActiveIndex((current) =>
      current === 0 ? recommendations.length - 1 : current - 1,
    )
  }

  function showNext() {
    setActiveIndex((current) =>
      current === recommendations.length - 1 ? 0 : current + 1,
    )
  }

  async function handleWatchTrailer() {
    const trailerWindow = window.open('about:blank', '_blank')

    if (!trailerWindow) return

    trailerWindow.opener = null

    try {
      const response =
        activeItem.mediaType === 'movie'
          ? await getMovieVideos(activeItem.id)
          : await getTVShowVideos(activeItem.id)

      const trailer = selectTrailer(response.results)

      if (trailer) {
        trailerWindow.location.href = `https://www.youtube.com/watch?v=${trailer.key}`
      } else {
        trailerWindow.close()
      }
    } catch {
      trailerWindow.close()
    }
  }

  if (isLoading) {
    return <section className='hero hero--loading' />
  }

  if (error || !activeItem) {
    return null
  }

  const detailsPath =
    activeItem.mediaType === 'movie'
      ? `/movies/${activeItem.id}`
      : `/tv-shows/${activeItem.id}`

  return (
    <section
      className='hero'
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false)
        }
      }}
    >
      <img
        key={activeItem.id}
        className='hero__image'
        src={activeItem.backdrop}
        alt=''
      />

      <div className='hero__overlay' />

      <div className='hero__container'>
        <div className='hero__content' key={activeItem.id}>
          <span className='hero__eyebrow'>
            <span className='hero__indicator' />
            Featured {activeItem.mediaType === 'movie' ? 'Film' : 'TV Show'}
          </span>

          <h1 className='hero__title'>{activeItem.title}</h1>

          <div className='hero__metadata'>
            <span>{activeItem.year}</span>
            <span className='hero__separator'>•</span>
            <span>
              {activeItem.mediaType === 'movie' ? 'Movie' : 'TV Show'}
            </span>
          </div>

          <div className='hero__rating'>
            <Star size={16} fill='currentColor' />
            <span>{activeItem.rating?.toFixed(1) || 'N/A'}</span>
            <span className='hero__rating-label'>TMDB Rating</span>
          </div>

          <p className='hero__description'>{activeItem.overview}</p>

          <div className='hero__actions'>
            <button
              type='button'
              onClick={handleWatchTrailer}
              className='hero__button hero__button--primary'
            >
              <Play size={18} fill='currentColor' />
              Watch Trailer
            </button>

            <Link
              to={detailsPath}
              className='hero__button hero__button--secondary'
            >
              <Info size={18} />
              More Details
            </Link>
          </div>
        </div>

        <div
          className={`hero__carousel-controls ${
            controlsRevealed ? 'hero__carousel-controls--revealed' : ''
          }`}
          onMouseEnter={() => setControlsRevealed(true)}
        >
          <button
            type='button'
            className='hero__arrow'
            onClick={showPrevious}
            aria-label='Previous recommendation'
          >
            <ChevronLeft size={20} />
          </button>

          <div className='hero__pagination'>
            {recommendations.map((item, index) => (
              <button
                key={`${item.mediaType}-${item.id}`}
                type='button'
                className={`hero__pagination-line ${
                  index === activeIndex ? 'hero__pagination-line--active' : ''
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show recommendation ${index + 1}`}
                aria-current={index === activeIndex ? 'true' : undefined}
              />
            ))}
          </div>

          <button
            type='button'
            className='hero__arrow'
            onClick={showNext}
            aria-label='Next recommendation'
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  )
}

export default Hero
