import { requestTMDB } from './tmdbService'
import {
  calculateWeightedRating,
  DEFAULT_REFERENCE_AVERAGE,
} from '../utils/rating'

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500'

export async function getTVGenres({ signal } = {}) {
  const data = await requestTMDB('/genre/tv/list', { signal })

  return data.genres
}

export async function getPopularTVShows({ page = 1, signal } = {}) {
  return requestTMDB(`/tv/popular?page=${page}`, { signal })
}

export async function getTVDetails(tvId, { signal } = {}) {
  return requestTMDB(
    `/tv/${tvId}?append_to_response=aggregate_credits,credits`,
    { signal },
  )
}

export async function getTVSeasonDetails(tvId, seasonNumber, { signal } = {}) {
  return requestTMDB(`/tv/${tvId}/season/${seasonNumber}`, { signal })
}

export async function getTrendingTVShows({ page = 1, signal } = {}) {
  return requestTMDB(`/trending/tv/day?page=${page}`, { signal })
}

export async function getTopRatedTVShows({ page = 1, signal } = {}) {
  return requestTMDB(`/tv/top_rated?page=${page}`, { signal })
}

export async function getDiscoverTVShows({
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

  return requestTMDB(`/discover/tv?${params}`, { signal })
}

export async function getDiscoverTVPool({ genreId, pages = 10, signal } = {}) {
  const requests = Array.from({ length: pages }, (_, index) =>
    getDiscoverTVShows({
      page: index + 1,
      genreId,
      sortBy: 'popularity.desc',
      signal,
    }),
  )

  const responses = await Promise.all(requests)

  const uniqueShows = [
    ...new Map(
      responses
        .flatMap((response) => response.results)
        .map((show) => [show.id, show]),
    ).values(),
  ]

  return {
    results: uniqueShows,
    totalResults: responses[0]?.total_results || 0,
  }
}

export function normalizeTVShows(shows, genres) {
  const genreMap = Object.fromEntries(
    (genres || []).map((genre) => [genre.id, genre.name]),
  )

  return shows.map((show) => ({
    id: show.id,
    title: show.name,
    year: show.first_air_date ? show.first_air_date.slice(0, 4) : 'Unknown',
    rating: show.vote_average,
    weightedRating: calculateWeightedRating(show, {
      referenceAverage: DEFAULT_REFERENCE_AVERAGE,
    }),
    voteCount: show.vote_count,
    popularity: show.popularity,
    genre:
      show.genre_ids
        .map((id) => genreMap[id])
        .filter(Boolean)
        .join(' • ') || 'Uncategorized',
    poster: show.poster_path ? `${IMAGE_BASE_URL}${show.poster_path}` : null,
    overview: show.overview,
    firstAirDate: show.first_air_date || null,
    originalName: show.original_name,
    originalCountries: show.origin_country || [],
  }))
}

export function normalizeTVDetails(show) {
  return {
    id: show.id,
    title: show.name,
    originalName: show.original_name,
    tagline: show.tagline,
    overview: show.overview,

    firstAirDate: show.first_air_date || null,
    lastAirDate: show.last_air_date || null,

    status: show.status,
    type: show.type,
    numberOfSeasons: show.number_of_seasons,
    numberOfEpisodes: show.number_of_episodes,

    rating: show.vote_average,
    voteCount: show.vote_count,
    popularity: show.popularity,

    creators: (show.created_by || []).map((person) => ({
      id: person.id,
      name: person.name,
      profile: person.profile_path
        ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
        : null,
    })),

    crew: (show.aggregate_credits?.crew || [])
      .filter((person) =>
        ['Directing', 'Writing', 'Production'].includes(person.department),
      )
      .slice(0, 12)
      .map((person) => ({
        id: person.id,
        name: person.name,
        department: person.department,
        jobs: person.jobs?.map((job) => job.job) || [],
        profile: person.profile_path
          ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
          : null,
      })),

    cast: (show.aggregate_credits?.cast || []).slice(0, 20).map((person) => ({
      id: person.id,
      name: person.name,
      character: person.roles?.[0]?.character || 'Unknown',
      profile: person.profile_path
        ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
        : null,
      episodeCount: person.total_episode_count,
    })),

    genres: (show.genres || []).map((genre) => genre.name),

    networks: (show.networks || []).map((network) => ({
      id: network.id,
      name: network.name,
      logo: network.logo_path
        ? `https://image.tmdb.org/t/p/w185${network.logo_path}`
        : null,
      country: network.origin_country,
    })),

    seasons: (show.seasons || []).map((season) => ({
      id: season.id,
      name: season.name,
      seasonNumber: season.season_number,
      episodeCount: season.episode_count,
      airDate: season.air_date || null,
      poster: season.poster_path
        ? `${IMAGE_BASE_URL}${season.poster_path}`
        : null,
    })),

    poster: show.poster_path
      ? `https://image.tmdb.org/t/p/original${show.poster_path}`
      : null,

    backdrop: show.backdrop_path
      ? `https://image.tmdb.org/t/p/original${show.backdrop_path}`
      : null,
  }
}

export function normalizeTVSeason(season) {
  return {
    id: season.id,
    name: season.name,
    seasonNumber: season.season_number,
    overview: season.overview,
    airDate: season.air_date || null,
    episodeCount: season.episodes?.length || 0,

    poster: season.poster_path
      ? `https://image.tmdb.org/t/p/original${season.poster_path}`
      : null,

    episodes: (season.episodes || []).map((episode) => ({
      id: episode.id,
      name: episode.name,
      episodeNumber: episode.episode_number,
      seasonNumber: episode.season_number,
      overview: episode.overview,
      airDate: episode.air_date || null,
      runtime: episode.runtime,
      rating: episode.vote_average,
      voteCount: episode.vote_count,

      still: episode.still_path
        ? `https://image.tmdb.org/t/p/w500${episode.still_path}`
        : null,
    })),
  }
}

export async function getTVShowVideos(id, { signal } = {}) {
  return requestTMDB(`/tv/${id}/videos`, { signal })
}
