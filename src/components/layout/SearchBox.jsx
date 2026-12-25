import { useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

export function SearchBox({ query, search, closeMenus }) {
  const input = useRef()
  const [expanded, setExpanded] = useState(false)
  const { t } = useLibrary()
  function clear() {
    search('')
    input.current.blur()
    setExpanded(false)
  }

  return (
    <form role="search" className={'search-box' + (expanded || query ? ' expanded' : '')}
      onSubmit={event => { event.preventDefault(); input.current.blur() }}
      onKeyDown={event => { if (event.key === 'Escape') clear() }}>
      <button type="button" aria-label={t.search} onClick={() => {
        closeMenus()
        setExpanded(true)
        requestAnimationFrame(() => input.current.focus())
      }}><Search size={20} /></button>
      <input ref={input} type="text" placeholder={t.search} aria-label={t.search} autoComplete="off"
        value={query} onFocus={() => { closeMenus(); setExpanded(true) }}
        onBlur={() => setExpanded(false)} onChange={event => search(event.target.value)} />
      {(query || expanded) && <button type="button" aria-label={t.clear}
        onMouseDown={event => event.preventDefault()} onClick={clear}><X size={18} /></button>}
    </form>
  )
}
