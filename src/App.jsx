import { Routes, Route } from 'react-router'

import Navbar from './components/Navbar/Navbar'
import Home from './pages/Home'
import Movies from './pages/Movies/Movies'
import MovieDetails from './pages/MovieDetails/MovieDetails'
import TVShows from './pages/TVShows/TVShows'
import TVDetails from './pages/TVDetails/TVDetails'
import Watchlist from './pages/Watchlist/Watchlist'
import ScrollManager from './components/ScrollManager/ScrollManager'

import './App.css'

function NotFound() {
  return (
    <main className='page-container'>
      <section className='section'>
        <h1 className='section__title'>404</h1>
        <p className='section__description'>
          The page you're looking for doesn't exist.
        </p>
      </section>
    </main>
  )
}

function App() {
  return (
    <div className='app'>
      <ScrollManager />
      <Navbar />

      <div className='app__main'>
        <Routes>
          <Route path='/' element={<Home />} />

          <Route path='/movies' element={<Movies />} />

          <Route path='/movies/:movieId' element={<MovieDetails />} />

          <Route path='/tv-shows' element={<TVShows />} />

          <Route path='/tv-shows/:tvId' element={<TVDetails />} />

          <Route path='/watchlist' element={<Watchlist />} />

          <Route path='*' element={<NotFound />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
