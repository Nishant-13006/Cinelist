import { useState } from 'react'
import type { FormEvent } from 'react'
import { searchMoviesByTitle } from '../lib/tmdb'
import type { MovieSummary } from '../types'

export function StorylinePage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<MovieSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const normalizedQuery = query.trim()
    if (!normalizedQuery) {
      setResults([])
      setHasSearched(false)
      setError('')
      return
    }

    setLoading(true)
    setError('')

    try {
      const movies = await searchMoviesByTitle(normalizedQuery)
      setResults(movies.slice(0, 15))
      setHasSearched(true)
    } catch {
      setError('Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section-block">
      <h1>Storyline Search</h1>
      <p className="muted-text">Search for a movie and read its storyline summary.</p>

      <form className="search-row" onSubmit={handleSearch}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movie by title"
          aria-label="Search movie by title"
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {!loading && hasSearched && results.length === 0 && (
        <div className="state-panel">No storyline matches found.</div>
      )}

      <div className="storyline-grid">
        {results.map((movie) => (
          <article key={movie.id} className="story-card">
            <img src={movie.posterUrl} alt={`${movie.title} poster`} loading="lazy" />
            <div className="story-card-content">
              <h3>{movie.title}</h3>
              <p className="storyline-clamp">
                {movie.overview || 'No storyline is currently available for this movie.'}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
