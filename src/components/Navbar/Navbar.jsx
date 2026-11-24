import { useState } from 'react'
import { NavLink } from 'react-router'
import { Search, Menu, X } from 'lucide-react'

import { useWatchlist } from '../../context/WatchlistContext'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const { watchlist } = useWatchlist()

  function handleHomeClick() {
    setMenuOpen(false)

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'instant' : 'smooth',
    })
  }

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Movies', to: '/movies' },
    { label: 'TV Shows', to: '/tv-shows' },
    { label: 'Watchlist', to: '/watchlist' },
  ]

  return (
    <header className='navbar'>
      <div className='navbar__container'>
        <NavLink to='/' className='navbar__brand' onClick={handleHomeClick}>
          <img
            src='/dreibach-logo.svg'
            alt='Dreibach'
            className='navbar__logo'
          />
        </NavLink>

        <nav
          id='primary-navigation'
          className={`navbar__nav ${menuOpen ? 'navbar__nav--open' : ''}`}
          aria-label='Main navigation'
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
              }
              onClick={() => {
                if (link.to === '/') {
                  handleHomeClick()
                } else {
                  setMenuOpen(false)
                }
              }}
            >
              <span>{link.label}</span>

              {link.to === '/watchlist' && watchlist.length > 0 && (
                <span className='navbar__watchlist-count'>
                  {watchlist.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <form
          className='navbar__search'
          onSubmit={(event) => event.preventDefault()}
          role='search'
        >
          <Search size={18} />
          <input
            type='search'
            placeholder='Search Movies, TV Shows'
            aria-label='Search movies and TV shows'
          />
        </form>

        {/* Mobile menu button */}
        <button
          className='navbar__menu--toggle'
          type='button'
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls='primary-navigation'
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  )
}

export default Navbar
