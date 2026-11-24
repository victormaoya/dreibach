import './MovieCardSkeleton.css'

function MovieCardSkeleton() {
  return (
    <article className='movie-skeleton' aria-hidden='true'>
      <div className='movie-skeleton__poster' />

      <div className='movie-skeleton__info'>
        <div className='movie-skeleton__title' />
        <div className='movie-skeleton__metadata' />
      </div>
    </article>
  )
}

export default MovieCardSkeleton