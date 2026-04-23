import type { MovieSummary } from '../types'

interface TMDbMovie {
  id: number
  title: string
  poster_path: string | null
  release_date: string
  vote_average: number
  overview: string
}

interface TMDbMovieListResponse {
  results: TMDbMovie[]
}

interface TMDbVideo {
  key: string
  site: string
  type: string
  official: boolean
}

interface TMDbVideoResponse {
  results: TMDbVideo[]
}

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500'

function getApiKey(): string {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY
  if (!apiKey) {
    throw new Error('Missing environment variable: VITE_TMDB_API_KEY')
  }
  return apiKey
}

async function tmdbGet<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`)
  const searchParams = new URLSearchParams({
    api_key: getApiKey(),
    language: 'en-US',
    ...params,
  })

  url.search = searchParams.toString()

  const response = await fetch(url)
  if (!response.ok) {
    const responseText = await response.text()
    throw new Error(responseText || 'TMDb request failed')
  }

  return (await response.json()) as T
}

function toMovieSummary(movie: TMDbMovie): MovieSummary {
  return {
    id: movie.id,
    title: movie.title,
    posterUrl: movie.poster_path
      ? `${TMDB_IMAGE_URL}${movie.poster_path}`
      : 'https://via.placeholder.com/500x750?text=No+Poster',
    releaseDate: movie.release_date,
    rating: movie.vote_average,
    overview: movie.overview,
  }
}

export async function fetchTrendingMovies(): Promise<MovieSummary[]> {
  const data = await tmdbGet<TMDbMovieListResponse>('/trending/movie/week')
  return data.results.map(toMovieSummary)
}

export async function fetchUpcomingMovies(): Promise<MovieSummary[]> {
  const data = await tmdbGet<TMDbMovieListResponse>('/movie/upcoming')
  return data.results.map(toMovieSummary)
}

export async function searchMoviesByTitle(query: string): Promise<MovieSummary[]> {
  const normalizedQuery = query.trim()
  if (!normalizedQuery) {
    return []
  }

  const data = await tmdbGet<TMDbMovieListResponse>('/search/movie', {
    query: normalizedQuery,
    include_adult: 'false',
  })

  return data.results.map(toMovieSummary)
}

export async function fetchMovieTrailerUrl(movieId: number): Promise<string | null> {
  const data = await tmdbGet<TMDbVideoResponse>(`/movie/${movieId}/videos`)
  const youTubeVideos = data.results.filter((video) => video.site === 'YouTube')

  if (!youTubeVideos.length) {
    return null
  }

  const trailer =
    youTubeVideos.find((video) => video.type === 'Trailer' && video.official) ??
    youTubeVideos.find((video) => video.type === 'Trailer') ??
    youTubeVideos[0]

  return trailer?.key ? `https://www.youtube.com/watch?v=${trailer.key}` : null
}
