import { useState } from 'react'
import { ArrowDownWideNarrow, Heart, SearchX } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { genres } from '../../data/catalog.js'
import { MovieCard } from './MovieCard.jsx'

export function Results({ movies, navigate, title, favorites, showFilters, route, request }) {
  const { t } = useLibrary()
  const [sort, setSort] = useState('defaultSort')
  const ordered = [...movies]
  if (sort === 'byRating') ordered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  if (sort === 'byYear') ordered.sort((a, b) => (b.year || 0) - (a.year || 0))
  return (
    <div className="container catalog-page">
      <div className="page-heading">
        <h1>{title}</h1>
        {movies.length > 1 && (
          <label className="sort">
            <ArrowDownWideNarrow size={18} />
            <select value={sort} aria-label={t.sort} onChange={event => setSort(event.target.value)}>
              {['defaultSort', 'byYear', 'byRating'].map(key => <option key={key} value={key}>{t[key]}</option>)}
            </select>
          </label>
        )}
      </div>
      {showFilters && <div className="filters">
        {['movies', ...genres, 'shorts', 'classics'].map(id => <button key={id}
          aria-pressed={id === route} onClick={() => navigate(id)}>
          {id === 'movies' ? t.all : t.genre[id] || t[id]}
        </button>)}
      </div>}
      {movies.length > 0 && (
        <div className={'movie-grid' + (route === 'shorts' ? ' landscape' : '')}>
          {ordered.map(movie => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}
      {request?.loading && <p className="status" role="status">{t.loading}</p>}
      {request?.error && <p className="status" role="alert">
        {t.offline} <button className="retry" onClick={request.retry}>{t.retry}</button>
      </p>}
      {!movies.length && !request?.loading && !request?.error && (
        <div className="empty-state">
          {favorites ? <Heart /> : <SearchX />}
          <h2>{favorites ? t.noFavorites : t.noResults}</h2>
          <p>{favorites ? t.pickFavorites : t.trySearch}</p>
          <button className="button primary" onClick={() => navigate('movies')}>{t.explore}</button>
        </div>
      )}
    </div>
  )
}
