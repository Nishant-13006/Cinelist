import { useEffect, useState } from 'react'
import { fetchMovieTrailerUrl, fetchTrendingMovies, fetchUpcomingMovies } from '../lib/tmdb'
import type { MovieSummary } from '../types'
import { formatReleaseDate } from '../utils'

interface MovieCardProps {
  movie: MovieSummary
}

function MovieCard({ movie }: MovieCardProps) {
  const [trailerLoading, setTrailerLoading] = useState(false)
  const [trailerError, setTrailerError] = useState('')

  const handleTrailer = async () => {
    setTrailerLoading(true)
    setTrailerError('')

    try {
      const trailerUrl = await fetchMovieTrailerUrl(movie.id)
      if (!trailerUrl) {
        setTrailerError('Trailer unavailable for this movie.')
        return
      }

      window.open(trailerUrl, '_blank', 'noopener,noreferrer')
    } catch {
      setTrailerError('Could not fetch trailer right now.')
    } finally {
      setTrailerLoading(false)
    }
  }

  return (
    <article className="movie-card">
      <img src={movie.posterUrl} alt={`${movie.title} poster`} loading="lazy" />
      <div className="movie-card-content">
        <h3>{movie.title}</h3>
        <p className="muted-text">Release: {formatReleaseDate(movie.releaseDate)}</p>
        <p className="muted-text">Rating: {movie.rating.toFixed(1)} / 10</p>
        <button type="button" className="btn btn-secondary" onClick={handleTrailer} disabled={trailerLoading}>
          {trailerLoading ? 'Loading trailer...' : 'Watch trailer'}
        </button>
        {trailerError && <p className="error-text small">{trailerError}</p>}
      </div>
    </article>
  )
}

interface SectionProps {
  title: string
  movies: MovieSummary[]
}

function DashboardSection({ title, movies }: SectionProps) {
  return (
    <section className="section-block">
      <h2>{title}</h2>
      {movies.length === 0 ? (
        <div className="state-panel">No movies available.</div>
      ) : (
        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </section>
  )
}

export function DashboardPage() {
  const [trending, setTrending] = useState<MovieSummary[]>([])
  const [upcoming, setUpcoming] = useState<MovieSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [trendingMovies, upcomingMovies] = await Promise.all([
          fetchTrendingMovies(),
          fetchUpcomingMovies(),
        ])

        if (!mounted) {
          return
        }

        setTrending(trendingMovies.slice(0, 12))
        setUpcoming(upcomingMovies.slice(0, 12))
      } catch {
        if (mounted) {
          setError('Unable to load dashboard movies. Check your TMDb API key and try again.')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    void loadDashboard()

    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return <div className="state-panel">Loading dashboard movies...</div>
  }

  if (error) {
    return <div className="state-panel error-text">{error}</div>
  }

  return (
    <>
      <DashboardSection title="Trending Movies" movies={trending} />
      <DashboardSection title="Upcoming Movies" movies={upcoming} />
    </>
  )
}
