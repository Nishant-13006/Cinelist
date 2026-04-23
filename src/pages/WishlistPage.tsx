import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import { db } from '../lib/firebase'
import { searchMoviesByTitle } from '../lib/tmdb'
import type { MovieSummary, WishlistMovie } from '../types'

export function WishlistPage() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<MovieSummary[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')

  const [wishlist, setWishlist] = useState<WishlistMovie[]>([])
  const [wishlistLoading, setWishlistLoading] = useState(true)
  const [wishlistError, setWishlistError] = useState('')

  useEffect(() => {
    if (!user) {
      return
    }

    const listQuery = query(
      collection(db, 'users', user.uid, 'wishlist'),
      orderBy('order', 'asc'),
    )

    const unsubscribe = onSnapshot(
      listQuery,
      (snapshot) => {
        const items = snapshot.docs.map((snapshotDoc) => {
          const data = snapshotDoc.data() as Omit<WishlistMovie, 'id'>
          return {
            id: snapshotDoc.id,
            movieId: data.movieId,
            title: data.title,
            posterUrl: data.posterUrl,
            order: data.order,
          }
        })

        setWishlist(items)
        setWishlistLoading(false)
      },
      () => {
        setWishlistError('Could not load your wishlist.')
        setWishlistLoading(false)
      },
    )

    return () => {
      unsubscribe()
    }
  }, [user])

  const wishlistMovieIds = useMemo(() => new Set(wishlist.map((item) => item.movieId)), [wishlist])

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const normalized = searchQuery.trim()
    if (!normalized) {
      setSearchResults([])
      setSearchError('')
      return
    }

    setSearchLoading(true)
    setSearchError('')

    try {
      const movies = await searchMoviesByTitle(normalized)
      setSearchResults(movies.slice(0, 12))
    } catch {
      setSearchError('Movie search failed. Please try again.')
    } finally {
      setSearchLoading(false)
    }
  }

  const handleAdd = async (movie: MovieSummary) => {
    if (!user || wishlistMovieIds.has(movie.id)) {
      return
    }

    try {
      const nextOrder = wishlist.length
      const movieDocRef = doc(db, 'users', user.uid, 'wishlist', String(movie.id))
      await setDoc(movieDocRef, {
        movieId: movie.id,
        title: movie.title,
        posterUrl: movie.posterUrl,
        order: nextOrder,
      })
    } catch {
      setWishlistError('Failed to add movie to wishlist.')
    }
  }

  const handleRemove = async (item: WishlistMovie) => {
    if (!user) {
      return
    }

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'wishlist', item.id))
    } catch {
      setWishlistError('Failed to remove movie from wishlist.')
    }
  }

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (!user) {
      return
    }

    const currentItem = wishlist[index]
    const swapItem = wishlist[index + direction]

    if (!currentItem || !swapItem) {
      return
    }

    try {
      const batch = writeBatch(db)
      const currentDocRef = doc(db, 'users', user.uid, 'wishlist', currentItem.id)
      const swapDocRef = doc(db, 'users', user.uid, 'wishlist', swapItem.id)

      batch.update(currentDocRef, { order: swapItem.order })
      batch.update(swapDocRef, { order: currentItem.order })

      await batch.commit()
    } catch {
      setWishlistError('Failed to reorder wishlist.')
    }
  }

  return (
    <section className="section-block">
      <h1>Wishlist</h1>
      <p className="muted-text">Search TMDb movies, add to your list, remove, and reorder them.</p>

      <form className="search-row" onSubmit={handleSearch}>
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search movies for wishlist"
          aria-label="Search movies for wishlist"
        />
        <button type="submit" className="btn btn-primary" disabled={searchLoading}>
          {searchLoading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {searchError && <p className="error-text">{searchError}</p>}

      {searchResults.length > 0 && (
        <div className="movie-grid compact-grid">
          {searchResults.map((movie) => (
            <article key={movie.id} className="movie-card">
              <img src={movie.posterUrl} alt={`${movie.title} poster`} loading="lazy" />
              <div className="movie-card-content">
                <h3>{movie.title}</h3>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    void handleAdd(movie)
                  }}
                  disabled={wishlistMovieIds.has(movie.id)}
                >
                  {wishlistMovieIds.has(movie.id) ? 'Added' : 'Add to wishlist'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <h2>Your Wishlist</h2>

      {wishlistError && <p className="error-text">{wishlistError}</p>}

      {wishlistLoading && <div className="state-panel">Loading wishlist...</div>}

      {!wishlistLoading && wishlist.length === 0 && (
        <div className="state-panel">No movies in your wishlist yet.</div>
      )}

      {!wishlistLoading && wishlist.length > 0 && (
        <div className="list-stack">
          {wishlist.map((item, index) => (
            <article key={item.id} className="wishlist-row">
              <img src={item.posterUrl} alt={`${item.title} poster`} loading="lazy" />
              <p>{item.title}</p>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={index === 0}
                  onClick={() => {
                    void handleMove(index, -1)
                  }}
                >
                  Move up
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={index === wishlist.length - 1}
                  onClick={() => {
                    void handleMove(index, 1)
                  }}
                >
                  Move down
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    void handleRemove(item)
                  }}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
