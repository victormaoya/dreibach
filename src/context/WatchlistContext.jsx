import { createContext, useContext, useEffect, useState } from 'react'

const WatchlistContext = createContext(null)

const STORAGE_KEY = 'dreibach-watchlist'

function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const savedWatchlist = localStorage.getItem(STORAGE_KEY)

      return savedWatchlist
        ? JSON.parse(savedWatchlist).map((item) => ({
            ...item,
            mediaType: item.mediaType || 'movie',
          }))
        : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist))
  }, [watchlist])

  function addToWatchlist(media) {
    const mediaType = media.mediaType || 'movie'

    setWatchlist((previous) =>
      previous.some(
        (item) =>
          item.id === media.id && (item.mediaType || 'movie') === mediaType,
      )
        ? previous
        : [...previous, { ...media, mediaType }],
    )
  }

  function removeFromWatchlist(mediaId, mediaType = 'movie') {
    setWatchlist((previous) =>
      previous.filter(
        (item) =>
          item.id !== mediaId || (item.mediaType || 'movie') !== mediaType,
      ),
    )
  }

  function isInWatchlist(mediaId, mediaType = 'movie') {
    return watchlist.some(
      (item) =>
        item.id === mediaId && (item.mediaType || 'movie') === mediaType,
    )
  }

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  )
}

function useWatchlist() {
  const context = useContext(WatchlistContext)

  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider')
  }

  return context
}

export { WatchlistProvider, useWatchlist }
