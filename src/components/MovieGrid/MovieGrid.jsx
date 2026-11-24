import MovieCard from '../MovieCard/MovieCard'

function MovieGrid({ movies, mediaType = 'movie' }) {
  return (
    <div className='movie-grid'>
      {movies.map((movie) => {
        const itemMediaType = movie.mediaType || mediaType
        return (
          <MovieCard
            key={`${itemMediaType}-${movie.id}`}
            movie={movie}
            mediaType={itemMediaType}
          />
        )
      })}
    </div>
  )
}

export default MovieGrid
