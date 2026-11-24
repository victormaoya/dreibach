const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_ACCESS_TOKEN = import.meta.env.VITE_TMDB_ACCESS_TOKEN

export async function requestTMDB(endpoint, { signal } = {}) {
  if (!TMDB_ACCESS_TOKEN) {
    throw new Error('TMDB access token is missing. Check your .env.local file.')
  }

  let response

  try {
    response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
        accept: 'application/json',
      },
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error
    }

    throw new Error('Unable to connect to TMDB. Check your Internet connection.')
  }

  let data

  try {
    data = await response.json()
  } catch {
    throw new Error('TMDB returned an invalid response.')
  }

  if (!response.ok) {
    throw new Error(data.status_message || 'TMDB request failed.')
  }

  return data
}
