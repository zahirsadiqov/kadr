import { useLibrary } from '../context/Library.jsx'
import { genres, trending } from '../data/catalog.js'
import { shorts } from '../data/shorts.js'
import { classics } from '../data/classics.js'
import { Results } from '../components/movies/Results.jsx'

export function CatalogPage({ route, navigate, catalog, latest, online, highlights }) {
  const { t, favorites } = useLibrary()
  const byGenre = genres.includes(route)
  const categories = { favorites, movies: catalog, trending, latest, shorts, classics, picks: highlights }
  const movies = byGenre ? catalog.filter(movie => movie.genres.includes(route)) : categories[route]
  const showFilters = byGenre || ['movies', 'shorts', 'classics'].includes(route)
  return (
    <Results key={route} movies={movies} title={t.genre[route] || t[route] || t.account[route]} navigate={navigate}
      favorites={route === 'favorites'} showFilters={showFilters} route={route}
      request={route === 'latest' || route === 'movies' ? online : null} />
  )
}
