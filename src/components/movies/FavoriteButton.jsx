import { Heart } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { movieTitle } from '../../utils/movies.js'

export function FavoriteButton({ movie, withLabel = false }) {
  const { lang, t, toggleFavorite, isFavorite } = useLibrary()
  const active = isFavorite(movie.id)
  const label = active ? t.remove : t.add
  return (
    <button className={'favorite ' + (withLabel ? 'button glass' : 'icon-button glass')}
      onClick={() => toggleFavorite(movie)} title={label}
      aria-label={label + ' · ' + movieTitle(movie, lang)} aria-pressed={active}>
      <Heart fill={active ? 'currentColor' : 'none'} />
      {withLabel && <span>{active ? t.saved : t.add}</span>}
    </button>
  )
}
