import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

export function Player({ movie, title }) {
  const { t } = useLibrary()
  const [useEmbed, setUseEmbed] = useState(!movie.stream)
  const id = movie.youtube || movie.trailer
  const source = movie.source || 'https://www.youtube.com/watch?v=' + id
  return <>
    <div className="player">
      {useEmbed && !id ? <p role="alert">{t.videoError}</p> : useEmbed ? (
        <iframe title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
          src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0'} />
      ) : (
        <video src={movie.stream} controls autoPlay playsInline title={title}
          poster={movie.poster} onError={() => setUseEmbed(true)} />
      )}
    </div>
    <div className="player-info">
      <h2 id="movie-title">{title}</h2>
      <a className="external-link" href={source}
        target="_blank" rel="noopener noreferrer">
        {movie.source ? 'Wikimedia Commons' : t.openVideo}<ExternalLink size={15} />
      </a>
    </div>
  </>
}
