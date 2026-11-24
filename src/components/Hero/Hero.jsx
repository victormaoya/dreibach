import { Link } from 'react-router'
import { Play, Info, Star } from 'lucide-react'
import './Hero.css'

function Hero() {
  return (
    <section className='hero'>
      {/* Background image */}
      <img
        className='hero__image'
        src='https://images.unsplash.com/photo-1446776811953-b23d57bd21aa'
        alt=''
      />

      {/* Image overlays */}
      <div className='hero__overlay' />

      {/* Hero content */}
      <div className='hero__container'>
        <div className='hero__content'>
          <span className='hero__eyebrow'>
            <span className='hero__indicator' />
            Featured Film
          </span>

          <h1 className='hero__title'>Interstellar</h1>

          <div className='hero__metadata'>
            <span>2014</span>
            <span className='hero__separator'>•</span>
            <span>2h 49m</span>
            <span className='hero__separator'>•</span>
            <span>Sci-Fi</span>
            <span className='hero__separator'>•</span>
            <span>Adventure</span>
          </div>

          <div className='hero__rating'>
            <Star size={16} fill='currentColor' />
            <span>8.7</span>
            <span className='hero__rating-label'>IMDb Rating</span>
          </div>

          <p className='hero__description'>
            When Earth becomes uninhabitable, a team of explorers embarks on a
            journey through a wormhole in search of a new home for humanity.
          </p>

          <div className='hero__actions'>
            <a
              href='https://www.youtube.com/watch?v=zSWdZVtXT7E'
              target='_blank'
              rel='noopener noreferrer'
              className='hero__button hero__button--primary'
            >
              <Play size={18} fill='currentColor' />
              Watch Trailer
            </a>

            <Link to='/movies' className='hero__button hero__button--secondary'>
              <Info size={18} />
              Explore Movies
            </Link>
          </div>
        </div>

        <div className='hero__pagination'>
          <span className='hero__pagination-line hero__pagination-line--active' />
          <span className='hero__pagination-line' />
          <span className='hero__pagination-line' />
        </div>
      </div>
    </section>
  )
}

export default Hero
