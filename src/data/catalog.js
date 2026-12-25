import titles from './films.json' with { type: 'json' }
import { shorts } from './shorts.js'
import { classics } from './classics.js'

export const genres = ['Action', 'Comedy', 'Romance', 'Animation', 'Sci-Fi', 'Drama', 'Adventure', 'Thriller', 'Crime', 'Fantasy']
const featuredIds = ['tt15239678', 'tt0816692', 'tt1877830', 'tt1856101', 'tt15398776']
export const films = titles.map(movie => featuredIds.includes(movie.id) ? {
  ...movie,
  logo: '/images/featured/' + movie.id + '.png',
  background: '/images/featured/' + movie.id + '.jpg',
} : movie)
export const featured = featuredIds.map(id => films.find(movie => movie.id === id))
export const trending = films.slice(0, 12)
export const localCatalog = [...films, ...shorts, ...classics]
