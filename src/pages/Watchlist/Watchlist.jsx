import { Link } from 'react-router'
import { Bookmark, ArrowRight } from 'lucide-react'

import { useWatchlist } from '../../context/WatchlistContext'
import MovieGrid from '../../components/MovieGrid/MovieGrid'
import './Watchlist.css'

function Watchlist() {
  const { watchlist } = useWatchlist()

  return (
    <main className='page-container'>
      <section className='section'>
        <div className='section__header'>
          <div>
            <h1 className='section__title'>Your Watchlist</h1>
            <p className='section__description'>
              Films & TV Shows you've saved for later
            </p>
          </div>
        </div>

        {watchlist.length > 0 ? (
          <MovieGrid movies={watchlist} />
        ) : (
          <div className='watchlist-empty'>
            <div className='watchlist-empty__icon'>
              <Bookmark size={32} strokeWidth={1.4} />
            </div>

            <h2>Your watchlist is empty</h2>

            <p>
              Keep track of the films and series you want to watch.
              Save something that catches your eye and
              it'll be waiting here.
            </p>

            <Link to='/' className='watchlist-empty__button'>
              Explore Dreibach
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}

export default Watchlist