import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ExternalLink, X } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { fetchDetails } from '../../services/cinemeta.js'
import { description, movieTitle } from '../../utils/movies.js'
import { MovieMeta } from './MovieMeta.jsx'
import { PlayButton } from './PlayButton.jsx'
import { FavoriteButton } from './FavoriteButton.jsx'
import { Player } from './Player.jsx'
import '../../styles/dialog.css'

export function MovieDialog({ selection }) {
  const { t, lang, closeMovie } = useLibrary()
  const [movie, setMovie] = useState(selection.movie)
  const [playing, setPlaying] = useState(selection.play)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const dialog = useRef()
  const title = movieTitle(movie, lang)
  const synopsis = description(movie, lang)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    document.body.classList.add('dialog-open')
    return () => {
      element.close()
      document.body.classList.remove('dialog-open')
    }
  }, [])

  useEffect(() => {
    if (!movie.needsDetails) return
    const controller = new AbortController()
    fetchDetails(movie.id, controller.signal)
      .then(data => { if (!controller.signal.aborted) setMovie({ ...data, needsDetails: false }) })
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [movie.id, movie.needsDetails, attempt])

  return (
    <dialog ref={dialog} className={'movie-dialog' + (playing ? ' playing' : '')}
      aria-labelledby="movie-title" onCancel={closeMovie}
      onClick={event => { if (event.target === dialog.current) closeMovie() }}>
      <div className="dialog-inner">
        <div className="dialog-controls">
          {playing && <button className="icon-button" aria-label={t.back} onClick={() => setPlaying(false)}>
            <ArrowLeft />
          </button>}
          <button className="icon-button" aria-label={t.close} onClick={closeMovie}><X /></button>
        </div>
        {playing ? <Player movie={movie} title={title} /> : (
          <>
            <div className="movie-photo" style={{
              backgroundImage: 'url("' + (movie.background || 'https://images.metahub.space/background/medium/' + movie.id + '/img') + '"), url("' + movie.poster + '")',
            }} />
            <div className="movie-info">
              <h2 id="movie-title">{title}</h2>
              <MovieMeta movie={movie} />
              <div className="dialog-actions">
                <PlayButton movie={movie} onPlay={() => setPlaying(true)} />
                <FavoriteButton movie={movie} withLabel />
              </div>
              {movie.needsDetails && !error && <p role="status">{t.loading}</p>}
              {error && <p role="alert">{t.offline} <button className="retry"
                onClick={() => { setError(false); setAttempt(n => n + 1) }}>{t.retry}</button></p>}
              {movie.description && lang !== 'en' && <small>{t.original}</small>}
              {synopsis && <p lang={movie.description ? 'en' : lang}>{synopsis}</p>}
              {movie.director && <div className="credits"><b>{t.director}</b> {movie.director}</div>}
              {movie.cast && <div className="credits"><b>{t.cast}</b> {movie.cast}</div>}
              {movie.source ? (
                <a className="external-link" href={movie.source} target="_blank" rel="noopener noreferrer">
                  {t.classics} · Wikimedia Commons <ExternalLink size={14} />
                </a>
              ) : movie.stream ? (
                <a className="external-link" href={'https://studio.blender.org/projects/' + movie.id + '/'}
                  target="_blank" rel="noopener noreferrer">© Blender Foundation <ExternalLink size={14} /></a>
              ) : (
                <a className="external-link" href={'https://www.imdb.com/title/' + movie.id + '/'}
                  target="_blank" rel="noopener noreferrer">IMDb <ExternalLink size={14} /></a>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
