import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check, Globe, Heart, Menu, Moon, Sun, X } from 'lucide-react'
import { genres } from '../../data/catalog.js'
import { languages, useLibrary } from '../../context/Library.jsx'
import { SearchBox } from './SearchBox.jsx'
import { AccountMenu } from '../account/AccountMenu.jsx'
import '../../styles/header.css'

export function Header({ route, navigate, query, search }) {
  const { t, lang, setLang, theme, toggleTheme } = useLibrary()
  const [popup, setPopup] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [scrolled, setScrolled] = useState(window.scrollY > 20)
  const header = useRef()
  const home = route === 'home' && !query.trim()

  function closeMenus() {
    setPopup('')
    setMobileNav(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    const onClick = event => { if (!header.current.contains(event.target)) closeMenus() }
    const onKey = event => { if (event.key === 'Escape') closeMenus() }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerdown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerdown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  function go(path) {
    closeMenus()
    navigate(path)
  }
  function navLink(path, icon) {
    const selected = route === path && !query.trim()
    return <button className="nav-link" aria-current={selected ? 'page' : undefined}
      onClick={() => go(path)}>{icon}{t[path]}</button>
  }

  return (
    <header ref={header} className={'site-header' + (home && !scrolled ? ' over-hero' : '')}>
      <div className="container header-inner">
        <button className="brand" onClick={() => go('home')} aria-label={'Kadr · ' + t.home}>
          <img src="/kadr.svg" alt="" />Kadr
        </button>
        <nav className={'navigation' + (mobileNav ? ' open' : '')} aria-label={t.menu}>
          {navLink('home')}
          {navLink('movies')}
          <div className="dropdown">
            <button className="nav-link" aria-expanded={popup === 'genres'}
              aria-current={[...genres, 'shorts', 'classics'].includes(route) && !query ? 'page' : undefined}
              onClick={() => setPopup(popup === 'genres' ? '' : 'genres')}>
              {t.genres}<ChevronDown size={15} />
            </button>
            {popup === 'genres' && <div className="dropdown-panel genre-menu">
              {genres.map(id => <button key={id} onClick={() => go(id)}>{t.genre[id]}</button>)}
              <button className="shorts-link" onClick={() => go('shorts')}>{t.shorts}</button>
              <button className="shorts-link" onClick={() => go('classics')}>{t.classics}</button>
            </div>}
          </div>
          {navLink('favorites', <Heart size={17} />)}
        </nav>
        <div className="header-tools">
          <SearchBox query={query} search={search} closeMenus={closeMenus} />
          <div className="dropdown">
            <button className="language" aria-label={t.language} aria-expanded={popup === 'language'}
              onClick={() => { setMobileNav(false); setPopup(popup === 'language' ? '' : 'language') }}>
              <Globe size={19} /><span>{lang.toUpperCase()}</span><ChevronDown size={14} />
            </button>
            {popup === 'language' && <div className="dropdown-panel language-menu">
              {Object.entries(languages).map(([id, name]) => (
                <button key={id} onClick={() => { setLang(id); closeMenus() }} lang={id}>
                  {name}{lang === id && <Check size={16} />}
                </button>
              ))}
            </div>}
          </div>
          <button className="theme icon-button" onClick={() => { closeMenus(); toggleTheme() }}
            aria-label={theme === 'dark' ? t.themeLight : t.themeDark}>
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
          <AccountMenu expanded={popup === 'profile'} close={closeMenus} navigate={go}
            toggle={() => { setMobileNav(false); setPopup(popup === 'profile' ? '' : 'profile') }} />
          <button className="mobile-toggle icon-button" aria-label={t.menu} aria-expanded={mobileNav}
            onClick={() => { setPopup(''); setMobileNav(!mobileNav) }}>
            {mobileNav ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
