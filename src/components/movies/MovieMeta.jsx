import { Star } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { formatRuntime } from '../../utils/movies.js'

export function Rating({ value }) {
  return <span className="rating"><Star size={16} fill="currentColor" strokeWidth={1.5} />{value}</span>
}

export function MovieMeta({ movie, limit = 3 }) {
  const { t } = useLibrary()
  return (
    <div className="movie-meta">
      {movie.rating && <Rating value={movie.rating} />}
      {movie.year && <span>{movie.year}</span>}
      {movie.minutes > 0 && <span>{formatRuntime(movie.minutes, t)}</span>}
      {movie.genres.length > 0 && (
        <span className="meta-genres">
          {movie.genres.slice(0, limit).map((id, index) =>
            <span key={id}>{index > 0 && ', '}{t.genre[id] || id}</span>)}
        </span>
      )}
    </div>
  )
}
