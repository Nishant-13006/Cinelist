export function formatReleaseDate(releaseDate: string): string {
  if (!releaseDate) {
    return 'Unknown release date'
  }

  const parsedDate = new Date(releaseDate)
  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown release date'
  }

  return parsedDate.toLocaleDateString()
}

export function getYouTubeVideoId(link: string): string | null {
  try {
    const parsed = new URL(link)
    const host = parsed.hostname.toLowerCase()

    if (host.includes('youtu.be')) {
      const directId = parsed.pathname.replace('/', '').trim()
      return directId || null
    }

    if (host.includes('youtube.com')) {
      const fromQuery = parsed.searchParams.get('v')
      if (fromQuery) {
        return fromQuery
      }

      const pathParts = parsed.pathname.split('/').filter(Boolean)
      const shortsIndex = pathParts.indexOf('shorts')
      if (shortsIndex >= 0 && pathParts[shortsIndex + 1]) {
        return pathParts[shortsIndex + 1]
      }

      const embedIndex = pathParts.indexOf('embed')
      if (embedIndex >= 0 && pathParts[embedIndex + 1]) {
        return pathParts[embedIndex + 1]
      }
    }

    return null
  } catch {
    return null
  }
}

export async function getYouTubeTitle(link: string): Promise<string | null> {
  try {
    const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(link)}&format=json`
    const response = await fetch(url)

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as { title?: string }
    return data.title?.trim() || null
  } catch {
    return null
  }
}
