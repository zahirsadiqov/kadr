const endpoint = 'https://v3-cinemeta.strem.io'

async function request(path, signal) {
  const response = await fetch(endpoint + path + '.json', {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  })
  if (!response.ok) throw new Error('Cinemeta ' + response.status)
  return response.json()
}

const names = value => Array.isArray(value) ? value.slice(0, 4).join(', ') : value || ''

export function parseMovie(meta) {
  if (!meta || !/^tt\d+$/.test(meta.id) || !meta.name || meta.type !== 'movie') return null
  const trailer = meta.trailers?.find(item => item.type === 'Trailer')?.source || meta.trailerStreams?.[0]?.ytId
  return {
    id: meta.id,
    title: meta.name,
    year: (meta.year || meta.releaseInfo || '').toString().slice(0, 4),
    genres: Array.isArray(meta.genres) ? meta.genres : [],
    minutes: Number.parseInt(meta.runtime, 10) || null,
    rating: Number(meta.imdbRating) ? Number(meta.imdbRating).toFixed(1) : '',
    poster: 'https://images.metahub.space/poster/medium/' + meta.id + '/img',
    background: 'https://images.metahub.space/background/medium/' + meta.id + '/img',
    description: meta.description || '',
    director: names(meta.director),
    cast: names(meta.cast),
    trailer: /^[\w-]{11}$/.test(trailer) ? trailer : null,
    needsDetails: !meta.genres || !meta.description || !meta.cast?.length,
  }
}

export async function fetchMovies(query, signal) {
  const path = '/catalog/movie/top' + (query ? '/search=' + encodeURIComponent(query) : '')
  const { metas } = await request(path, signal)
  const movies = metas.map(parseMovie).filter(Boolean)
  if (query) return movies
  return movies.filter(movie => movie.rating && movie.year && movie.poster)
}

export async function fetchDetails(id, signal) {
  const { meta } = await request('/meta/movie/' + id, signal)
  const movie = parseMovie(meta)
  if (!movie) throw new Error('Missing movie')
  return movie
}
