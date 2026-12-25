import { useEffect, useState } from 'react'
import { genres } from '../data/catalog.js'

const paths = ['home', 'movies', 'favorites', 'trending', 'latest', 'shorts', 'classics', 'admin', 'picks', ...genres]

function readRoute() {
  const path = window.location.hash.slice(1)
  return paths.includes(path) ? path : 'home'
}

export function useRoute() {
  const [route, setRoute] = useState(readRoute)
  const [query, setQuery] = useState('')

  useEffect(() => {
    function onChange() {
      setQuery('')
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  function navigate(path) {
    setQuery('')
    window.location.hash = path
    window.scrollTo(0, 0)
  }

  function search(value) {
    setQuery(value)
    window.scrollTo(0, 0)
  }

  return { route, navigate, query, search }
}
