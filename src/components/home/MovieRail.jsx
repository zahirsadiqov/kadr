import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { MovieCard } from '../movies/MovieCard.jsx'

export function MovieRail({ id, icon: Icon, movies, navigate }) {
  const { t } = useLibrary()
  const rail = useRef()
  const [start, setStart] = useState(true)
  const [end, setEnd] = useState(false)
  const title = t.genre[id] || t[id] || t.account[id]

  useEffect(() => {
    const list = rail.current
    function update() {
      setStart(list.scrollLeft < 2)
      setEnd(list.scrollWidth - list.scrollLeft - list.clientWidth < 2)
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    list.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', update)
    }
  }, [movies.length])

  function move(direction) {
    const list = rail.current
    const gap = parseFloat(getComputedStyle(list).gap)
    list.scrollBy({ left: direction * (list.clientWidth + gap) })
  }

  return (
    <section className={'collection' + (id === 'shorts' ? ' landscape' : '')} aria-label={title}>
      <div className="rail-heading">
        <h2>{Icon && <Icon aria-hidden="true" />}{title}</h2>
        <button className="view-all" onClick={() => navigate(id)}>{t.showAll}<ChevronRight size={17} /></button>
      </div>
      <div className="rail-body">
        <div className="rail" ref={rail}>
          {movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
        </div>
        {!start && <button className="rail-arrow previous icon-button" onClick={() => move(-1)}
          aria-label={t.previous}><ChevronLeft /></button>}
        {!end && <button className="rail-arrow next icon-button" onClick={() => move(1)}
          aria-label={t.next}><ChevronRight /></button>}
      </div>
    </section>
  )
}
