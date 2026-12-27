import { useEffect, useState } from 'react'
import { useLibrary } from '../../context/Library.jsx'
import { localCharacters } from '../../data/characters.js'
import { localCatalog } from '../../data/catalog.js'
import { fetchCharacters } from '../../services/characters.js'
import { description } from '../../utils/movies.js'

export function MovieStory({ movie }) {
  const { t, lang } = useLibrary()
  const [online, setOnline] = useState([])
  const local = localCatalog.find(item => item.id === movie.id)
  const synopsis = description(local || movie, lang)
  const cast = movie.cast
  const characters = local ? localCharacters(local) : online
  const hasRoles = characters.some(item => item.role)

  useEffect(() => {
    if (local || !cast || movie.needsDetails) return
    const controller = new AbortController()
    fetchCharacters(movie.id, cast, lang, controller.signal)
      .then(result => { if (!controller.signal.aborted) setOnline(result) })
      .catch(() => {}) // The cast and synopsis remain available without Wikidata.
    return () => controller.abort()
  }, [movie.id, movie.needsDetails, local, cast, lang])

  return <div className="movie-story">
    {synopsis && <>
      <h3>{t.aboutMovie}</h3>
      {!local && lang !== 'en' && <small>{t.original}</small>}
      <p lang={local ? lang : 'en'}>{synopsis}</p>
    </>}
    {hasRoles ? <>
      <h3>{t.characters}</h3>
      <ul className="character-list">
        {characters.map(({ role, actor }) => (
          <li key={actor + role}>
            <strong>{role || actor}</strong>
            {actor && role && <span>{actor}</span>}
          </li>
        ))}
      </ul>
    </> : cast && <div className="credits"><b>{t.cast}</b> {cast}</div>}
    {movie.director && <div className="credits"><b>{t.director}</b> {movie.director}</div>}
  </div>
}
