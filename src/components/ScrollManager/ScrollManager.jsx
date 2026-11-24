import { useEffect, useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const scrollPositions = new Map()

function ScrollManager() {
  const location = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  useLayoutEffect(() => {
    function saveScrollPosition() {
      scrollPositions.set(location.key, window.scrollY)
    }

    window.addEventListener('scroll', saveScrollPosition, {
      passive: true
    })

    return () => {
      saveScrollPosition()
      window.removeEventListener('scroll', saveScrollPosition)
    }
  }, [location.key])

  useLayoutEffect(() => {
    if (navigationType === 'POP') {
      const savedPosition = scrollPositions.get(location.key) ?? 0

      window.scrollTo(0, savedPosition)
      return
    }

    if (location.state?.scrollTarget === 'trending') {
      return
    }

    window.scrollTo(0, 0)
  }, [location.key, navigationType, location.state])

  return null
}

export default ScrollManager