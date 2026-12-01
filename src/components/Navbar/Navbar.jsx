import { useEffect, useRef, useState } from 'react'
import useMediaSearch from '../../hooks/useMediaSearch'
import { NavLink, useNavigate } from 'react-router'
import { Search, Menu, X } from 'lucide-react'

import { useWatchlist } from '../../context/WatchlistContext'
import useTrendingMedia from '../../hooks/useTrendingMedia'

import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  const modalSearchInputRef = useRef(null)

  const { results: trendingResults, loading: trendingLoading } =
    useTrendingMedia(searchOpen)

  const {
    results: searchResults,
    loading: searchLoading,
    error: searchError,
  } = useMediaSearch(searchOpen ? searchQuery : '')

  function closeSearch() {
    setSearchOpen(false)
  }

  useEffect(() => {
    if (searchOpen) {
      modalSearchInputRef.current?.focus()
    }
  }, [searchOpen])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeSearch()
      }
    }

    if (searchOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [searchOpen, closeSearch])

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }

      if (event.key === 'Escape') {
        setSearchOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const { watchlist } = useWatchlist()
  const navigate = useNavigate()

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

  function handleSearchResultClick(result) {
    const path =
      result.mediaType === 'movie'
        ? `/movies/${result.id}`
        : `/tv-shows/${result.id}`

    navigate(path)
    setSearchOpen(false)
    setSearchQuery('')
  }

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Movies', to: '/movies' },
    { label: 'TV Shows', to: '/tv-shows' },
    { label: 'Watchlist', to: '/watchlist' },
  ]

  return (
    <>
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
                  isActive
                    ? 'navbar__link navbar__link--active'
                    : 'navbar__link'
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
              aria-label='Open search'
              aria-haspopup='dialog'
              aria-expanded={searchOpen}
              aria-controls='navbar-search-panel'
              readOnly
              onClick={() => setSearchOpen(true)}
            />
            <kbd className='navbar__search-shortcut'>⌘ K</kbd>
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
      {searchOpen && (
        <div className='navbar__search-overlay' onClick={closeSearch}>
          <div
            id='navbar-search-panel'
            className='navbar__search-panel'
            role='dialog'
            aria-label='Search movies and TV shows'
            aria-modal='true'
            onClick={(event) => event.stopPropagation()}
          >
            <form
              className='navbar__modal-search'
              onSubmit={(event) => event.preventDefault()}
              role='search'
            >
              <input
                ref={modalSearchInputRef}
                type='search'
                placeholder='Search movies and TV shows...'
                aria-label='Search movies and TV shows'
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </form>

            <div className='navbar__search-scroll'>
              <section className='navbar__search-content'>
                <h2>
                  {searchQuery.trim() ? 'Search Results' : 'Trending Now'}
                </h2>

                <div className='navbar__search-results'>
                  {(searchQuery.trim() ? searchResults : trendingResults).map(
                    (result) => (
                      <button
                        key={`${result.mediaType}-${result.id}`}
                        type='button'
                        className='navbar__search-result'
                        onClick={() => handleSearchResultClick(result)}
                      >
                        {result.poster ? (
                          <img
                            src={result.poster}
                            alt=''
                            className='navbar__search-result-poster'
                          />
                        ) : (
                          <div className='navbar__search-result-poster navbar__search-result-poster--empty' />
                        )}

                        <div className='navbar__search-result-info'>
                          <span className='navbar__search-result-title'>
                            {result.title}
                          </span>

                          <span className='navbar__search-result-meta'>
                            {result.year} ·{' '}
                            {result.mediaType === 'movie' ? 'Movie' : 'TV Show'}
                          </span>
                        </div>
                      </button>
                    ),
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
