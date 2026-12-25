import { useState } from 'react'
import { Film, Play } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { movieTitle, formatRuntime } from '../../utils/movies.js'
import { FavoriteButton } from './FavoriteButton.jsx'
import { Rating } from './MovieMeta.jsx'

export function MovieCard({ movie }) {
  const { t, lang, openMovie } = useLibrary()
  const [missing, setMissing] = useState(false)
  const title = movieTitle(movie, lang)
  const genre = movie.genres[0]
  return (
    <article className="movie-card">
      <button className="open-movie" onClick={() => openMovie(movie)} aria-label={title}>
        <span className="poster">
          {missing ? <span className="poster-fallback"><Film />{title}</span>
            : <img loading="lazy" decoding="async" src={movie.poster} alt="" onError={() => setMissing(true)} />}
          {movie.rating && <Rating value={movie.rating} />}
          {movie.stream && <span className="full-label"><Play size={12} fill="currentColor" />{t.full}</span>}
        </span>
        <span className="card-title" title={title}>{title}</span>
        <span className="card-caption">
          {[movie.year, movie.stream ? formatRuntime(movie.minutes, t) : t.genre[genre] || genre]
            .filter(Boolean).join('  •  ')}
        </span>
      </button>
      <FavoriteButton movie={movie} />
    </article>
  )
}
