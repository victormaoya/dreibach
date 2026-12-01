import { getTrendingMovies } from './movieService'
import { getTrendingTVShows } from './tvService'

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original'

function shuffle(items) {
  const shuffled = [...items]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1))

    ;[shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]]
  }

  return shuffled
}

function normalizeHeroItem(item, mediaType) {
  const isMovie = mediaType === 'movie'
  const releaseDate = isMovie ? item.release_date : item.first_air_date

  return {
    id: item.id,
    title: isMovie ? item.title : item.name,
    year: releaseDate ? releaseDate.slice(0, 4) : 'Unknown',
    mediaType,
    rating: item.vote_average,
    overview: item.overview,
    backdrop: `${IMAGE_BASE_URL}${item.backdrop_path}`,
  }
}

export async function getHeroRecommendations({ signal } = {}) {
  const [movieData, tvData] = await Promise.all([
    getTrendingMovies({ signal }),
    getTrendingTVShows({ signal }),
  ])

  const movies = (movieData.results || []).filter(
    (movie) => movie.backdrop_path && movie.title,
  )

  const shows = (tvData.results || []).filter(
    (show) => show.backdrop_path && show.name,
  )

  const selectedMovies = shuffle(movies).slice(0, 4)
  const selectedShows = shuffle(shows).slice(0, 4)

  const recommendations = [
    ...selectedMovies.map((movie) => normalizeHeroItem(movie, 'movie')),
    ...selectedShows.map((show) => normalizeHeroItem(show, 'tv')),
  ]

  return shuffle(recommendations)
}

export function selectTrailer(videos) {
  const trailers = (videos || []).filter(
    (video) => video.site === 'YouTube' && video.type === 'Trailer',
  )

  trailers.sort((a, b) => {
    if (a.official !== b.official) {
      return Number(b.official) - Number(a.official)
    }

    return new Date(b.published_at) - new Date(a.published_at)
  })

  return trailers[0] || null
}
