import { Routes, Route } from 'react-router'

import Navbar from './components/Navbar/Navbar'
import Home from './pages/Home'
import Watchlist from './pages/Watchlist/Watchlist'
import MovieDetails from './pages/MovieDetails/MovieDetails'
import ScrollManager from './components/ScrollManager/ScrollManager'
import Movies from './pages/Movies/Movies'
import TVShows from './pages/TVShows/TVShows'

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

          <Route path='/watchlist' element={<Watchlist />} />

          <Route path='*' element={<NotFound />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
