import { Play } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

export function PlayButton({ movie, onPlay }) {
  const { t } = useLibrary()
  if (!movie.stream && !movie.trailer) return null
  return <button className="button primary" onClick={onPlay}>
    <Play size={19} strokeWidth={2.4} fill="currentColor" />
    {movie.stream ? t.play : t.trailer}
  </button>
}
