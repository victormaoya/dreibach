import { requestTMDB } from './tmdbService'
import {
  calculateWeightedRating,
  DEFAULT_REFERENCE_AVERAGE,
} from '../utils/rating'

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500'

export async function getMovieGenres({ signal } = {}) {
  const data = await requestTMDB('/genre/movie/list', { signal })

  return data.genres
}

export async function getTrendingMovies({ page = 1, signal } = {}) {
  return requestTMDB(`/trending/movie/day?page=${page}`, { signal })
}

export async function getTrendingMedia({ page = 1, signal } = {}) {
  const data = await requestTMDB(`/trending/all/day?page=${page}`, {
    signal,
  })

  return {
    ...data,
    results: (data.results || []).filter(
      (item) => item.media_type === 'movie' || item.media_type === 'tv',
    ),
  }
}

export async function getDiscoverMovies({
  page = 1,
  genreId,
  sortBy = 'popularity.desc',
  minimumVotes = 1000,
  signal,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    sort_by: sortBy,
  })

  if (sortBy === 'vote_average.desc') {
    params.set('vote_count.gte', String(minimumVotes))
  }

  if (genreId) {
    params.set('with_genres', String(genreId))
  }

  return requestTMDB(`/discover/movie?${params}`, { signal })
}

export async function getDiscoverMoviePool({
  genreId,
  pages = 10,
  signal,
} = {}) {
  const requests = Array.from({ length: pages }, (_, index) =>
    getDiscoverMovies({
      page: index + 1,
      genreId,
      sortBy: 'popularity.desc',
      signal,
    }),
  )

  const responses = await Promise.all(requests)

  const uniqueMovies = [
    ...new Map(
      responses
        .flatMap((response) => response.results)
        .map((movie) => [movie.id, movie]),
    ).values(),
  ]

  return {
    results: uniqueMovies,
    totalResults: responses[0]?.total_results || 0,
  }
}

export function normalizeMovies(
  movies,
  genres,
  referenceAverage = DEFAULT_REFERENCE_AVERAGE,
) {
  const genreMap = Object.fromEntries(
    (genres || []).map((genre) => [genre.id, genre.name]),
  )

  return movies.map((movie) => ({
    id: movie.id,
    title: movie.title,
    year: movie.release_date ? movie.release_date.slice(0, 4) : 'Unknown',
    releaseDate: movie.release_date || null,
    rating: movie.vote_average,
    voteCount: movie.vote_count,
    popularity: movie.popularity,
    weightedRating: calculateWeightedRating(movie, {
      referenceAverage,
    }),
    genre:
      movie.genre_ids
        .map((id) => genreMap[id])
        .filter(Boolean)
        .join(' • ') || 'Uncategorized',
    poster: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null,
    overview: movie.overview,
  }))
}

export async function getMovieDetails(movieId, { signal } = {}) {
  const data = await requestTMDB(
    `/movie/${movieId}?append_to_response=credits`,
    { signal },
  )

  const credits = data.credits || {}

  const director = credits.crew?.find((person) => person.job === 'Director')

  return {
    id: data.id,
    title: data.title,
    tagline: data.tagline,
    overview: data.overview,
    year: data.release_date ? data.release_date.slice(0, 4) : 'Unknown',
    releaseDate: data.release_date || null,
    rating: data.vote_average,
    runtime: data.runtime,
    status: data.status,
    genres: (data.genres || []).map((genre) => genre.name),

    poster: data.poster_path
      ? `https://image.tmdb.org/t/p/original${data.poster_path}`
      : null,

    backdrop: data.backdrop_path
      ? `https://image.tmdb.org/t/p/original${data.backdrop_path}`
      : null,

    director: director?.name || 'Unknown',

    cast: (credits.cast || []).slice(0, 8).map((person) => ({
      id: person.id,
      name: person.name,
      character: person.character,
      profile: person.profile_path
        ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
        : null,
    })),
  }
}

export async function searchMedia(query, { page = 1, signal } = {}) {
  const params = new URLSearchParams({
    query: query.trim(),
    page: String(page),
    include_adult: 'false',
  })

  const data = await requestTMDB(`/search/multi?${params}`, { signal })

  return {
    ...data,
    results: (data.results || []).filter(
      (item) => item.media_type === 'movie' || item.media_type === 'tv',
    ),
  }
}

export function normalizeMediaResults(results) {
  return results.map((item) => {
    const isMovie = item.media_type === 'movie'
    const releaseDate = isMovie ? item.release_date : item.first_air_date

    return {
      id: item.id,
      title: isMovie ? item.title : item.name,
      year: releaseDate ? releaseDate.slice(0, 4) : 'Unknown',
      mediaType: item.media_type,
      poster: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : null,
    }
  })
}

export async function getMovieVideos(id, { signal } = {}) {
  return requestTMDB(`/movie/${id}/videos`, { signal })
}
