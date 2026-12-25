import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { featured } from '../../data/catalog.js'
import { movieTitle, description } from '../../utils/movies.js'
import { FavoriteButton } from '../movies/FavoriteButton.jsx'
import { PlayButton } from '../movies/PlayButton.jsx'
import { MovieMeta } from '../movies/MovieMeta.jsx'
import '../../styles/hero.css'

export function Hero() {
  const [index, setIndex] = useState(0)
  const touch = useRef(null)
  const { t, lang, openMovie } = useLibrary()
  const movie = featured[index]
  const change = delta => setIndex(i => (i + delta + featured.length) % featured.length)

  return (
    <section className="hero" aria-label={t.featured}
      onTouchStart={e => { touch.current = e.touches[0] }}
      onTouchEnd={e => {
        if (!touch.current) return
        const dx = touch.current.clientX - e.changedTouches[0].clientX
        const dy = touch.current.clientY - e.changedTouches[0].clientY
        if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 2)) change(Math.sign(dx))
        touch.current = null
      }}>
      <img key={movie.id} className={'hero-image slide-' + index} src={movie.background}
        alt="" fetchPriority="high" />
      <div className="container hero-inner">
        <div className="hero-copy" aria-live="polite" key={movie.id}>
          <h1><img className={'title-art title-' + index} src={movie.logo} alt={movieTitle(movie, lang)} /></h1>
          <MovieMeta movie={movie} limit={3} />
          <p>{description(movie, lang)}</p>
          <div className="hero-actions">
            <PlayButton movie={movie} onPlay={() => openMovie(movie, true)} />
            <button className="button glass" onClick={() => openMovie(movie)}>
              <Info size={21} />{t.details}
            </button>
            <FavoriteButton movie={movie} />
          </div>
        </div>
        <div className="slider-controls">
          <div className="indicators">
            {featured.map((item, i) => (
              <button key={item.id} aria-label={movieTitle(item, lang)} aria-pressed={i === index}
                onClick={() => setIndex(i)} />
            ))}
          </div>
          <div className="slider-arrows">
            <button className="icon-button" onClick={() => change(-1)} aria-label={t.previous}><ChevronLeft /></button>
            <button className="icon-button" onClick={() => change(1)} aria-label={t.next}><ChevronRight /></button>
          </div>
        </div>
      </div>
    </section>
  )
}
