import { stories } from '../i18n/stories.js'

export function movieTitle(movie, lang) {
  return (lang === 'ru' && stories[movie.id]?.ruTitle) || movie.title
}

export function description(movie, lang) {
  return stories[movie.id]?.[lang] || movie.description
}

export function uniqueMovies(...groups) {
  const seen = new Set()
  return groups.flat().filter(movie => {
    if (seen.has(movie.id)) return false
    seen.add(movie.id)
    return true
  })
}

const normalize = text => text.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i').replaceAll('ə', 'e')
  .replace(/[^\p{L}\p{N}]+/gu, '')

export function searchLocal(movies, query) {
  const value = normalize(query)
  if (!value) return []
  return movies.filter(movie => {
    const story = stories[movie.id]
    return [movie.title, story?.ruTitle, story?.azTitle, movie.cast, movie.director]
      .some(field => field && normalize(field).includes(value))
  })
}

export function formatRuntime(minutes, t) {
  return [minutes >= 60 && Math.floor(minutes / 60) + ' ' + t.hours,
    minutes % 60 && minutes % 60 + ' ' + t.minutes].filter(Boolean).join(' ')
}
