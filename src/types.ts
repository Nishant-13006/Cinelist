export interface MovieSummary {
  id: number
  title: string
  posterUrl: string
  releaseDate: string
  rating: number
  overview: string
}

export interface WishlistMovie {
  id: string
  movieId: number
  title: string
  posterUrl: string
  order: number
}

export interface SavedYouTubeVideo {
  id: string
  title: string
  url: string
  videoId: string
  createdAt: number
}
