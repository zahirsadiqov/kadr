import { useState } from 'react'
import { Check, Plus, Search } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { localCatalog } from '../../data/catalog.js'
import { movieTitle, searchLocal } from '../../utils/movies.js'

export function Picks({ onEdit, busy }) {
  const { picks, t, lang } = useLibrary()
  const [filter, setFilter] = useState('')
  const movies = filter.trim() ? searchLocal(localCatalog, filter) : localCatalog
  const a = t.account

  return <>
    <p className="picks-help">{a.pickHelp}</p>
    <label className="input-wrap admin-search">
      <Search size={18} /><input type="search" value={filter} placeholder={t.search}
        aria-label={t.search} onChange={event => setFilter(event.target.value)} />
    </label>
    <div className="pick-grid">
      {movies.map(movie => {
        const title = movieTitle(movie, lang)
        const selected = picks.includes(movie.id)
        return <button className="pick-film" key={movie.id} disabled={busy}
          aria-label={(selected ? a.unpin : a.pin) + ' · ' + title}
          aria-pressed={selected} onClick={() => onEdit(movie.id, !selected)}>
          <img src={movie.poster} loading="lazy" alt="" />
          <span>{title}<small>{movie.year}</small></span>
          {selected ? <Check size={21} /> : <Plus size={21} />}
        </button>
      })}
    </div>
    {!movies.length && <p className="admin-no-results">{t.noResults}</p>}
  </>
}
