import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import { db } from '../lib/firebase'
import type { SavedYouTubeVideo } from '../types'
import { getYouTubeTitle, getYouTubeVideoId } from '../utils'

export function YouTubePage() {
  const { user } = useAuth()
  const [urlInput, setUrlInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [videos, setVideos] = useState<SavedYouTubeVideo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      return
    }

    const videosQuery = query(
      collection(db, 'users', user.uid, 'youtube'),
      orderBy('createdAt', 'desc'),
    )

    const unsubscribe = onSnapshot(
      videosQuery,
      (snapshot) => {
        const nextVideos = snapshot.docs.map((videoDoc) => {
          const data = videoDoc.data() as Omit<SavedYouTubeVideo, 'id'>
          return {
            id: videoDoc.id,
            title: data.title,
            url: data.url,
            videoId: data.videoId,
            createdAt: data.createdAt,
          }
        })

        setVideos(nextVideos)
        setLoading(false)
      },
      () => {
        setError('Unable to load saved videos.')
        setLoading(false)
      },
    )

    return () => {
      unsubscribe()
    }
  }, [user])

  const handleAdd = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!user) {
      return
    }

    const trimmed = urlInput.trim()
    const videoId = getYouTubeVideoId(trimmed)
    if (!videoId) {
      setError('Please paste a valid YouTube link.')
      return
    }

    if (videos.some((video) => video.videoId === videoId)) {
      setError('This video already exists in your list.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const derivedTitle = (await getYouTubeTitle(trimmed)) ?? `YouTube Video ${videoId}`

      await addDoc(collection(db, 'users', user.uid, 'youtube'), {
        title: derivedTitle,
        url: trimmed,
        videoId,
        createdAt: Date.now(),
      })

      setUrlInput('')
    } catch {
      setError('Failed to save video. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = async (id: string) => {
    if (!user) {
      return
    }

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'youtube', id))
    } catch {
      setError('Failed to remove video.')
    }
  }

  return (
    <section className="section-block">
      <h1>YouTube List</h1>
      <p className="muted-text">Paste a YouTube link to save and play it later.</p>

      <form className="search-row" onSubmit={handleAdd}>
        <input
          type="url"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-label="Paste YouTube link"
        />
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save video'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {loading && <div className="state-panel">Loading your saved videos...</div>}

      {!loading && videos.length === 0 && <div className="state-panel">No saved videos yet.</div>}

      {!loading && videos.length > 0 && (
        <div className="list-stack">
          {videos.map((video) => (
            <article key={video.id} className="youtube-row">
              <div className="youtube-frame-wrap">
                <iframe
                  src={`https://www.youtube.com/embed/${video.videoId}`}
                  title={video.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>

              <div className="youtube-meta">
                <h3>{video.title}</h3>
                <a href={video.url} target="_blank" rel="noreferrer" className="text-link">
                  Open original link
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    void handleRemove(video.id)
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
