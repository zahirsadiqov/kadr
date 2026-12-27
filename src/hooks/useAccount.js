import { useCallback, useEffect, useRef, useState } from 'react'
import { accountRequest } from '../services/accounts.js'
import { usePreference } from './usePreference.js'

const guest = { user: null, favorites: [], picks: [] }

// A setup link is created only in the local server terminal.
function takeInvite() {
  const match = window.location.hash.match(/^#setup=([\w-]{43})$/)
  if (!match) return ''
  history.replaceState(null, '', window.location.pathname + window.location.search)
  return match[1]
}

const initialInvite = takeInvite()

export function useAccount() {
  const [account, setAccount] = useState(guest)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState('')
  const [guestFavorites, setGuestFavorites] = usePreference('kadr.favorites', [], v =>
    Array.isArray(v) && v.every(item => item?.id && item.title && Array.isArray(item.genres)))
  const [form, setForm] = useState(initialInvite ? { mode: 'register', invite: initialInvite } : null)
  const generation = useRef(0)
  const pending = useRef(new Set())
  const { user, picks } = account
  const favorites = user ? account.favorites : guestFavorites

  const refresh = useCallback(async () => {
    if (pending.current.size) return
    const request = ++generation.current
    try {
      const result = await accountRequest('session')
      if (generation.current === request) setAccount(result)
    } catch {
      // Keep the guest catalog available if the account server is unreachable.
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    refresh()
    const onFocus = () => refresh()
    const onInvite = () => {
      const invite = takeInvite()
      if (invite) setForm({ mode: 'register', invite })
    }
    window.addEventListener('hashchange', onInvite)
    window.addEventListener('focus', onFocus)
    return () => {
      generation.current++
      window.removeEventListener('hashchange', onInvite)
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 4200)
    return () => clearTimeout(timer)
  }, [notice])

  async function submitAccount(mode, data) {
    const { recoveryCode, ...result } = await accountRequest(mode, mode === 'profile' ? 'PATCH' : 'POST', data)
    generation.current++
    if (mode !== 'recover' && mode !== 'recovery-code') setAccount(result)
    setReady(true)
    setForm(recoveryCode ? { mode: 'backup', code: recoveryCode, reset: mode === 'recover', email: data.email } : null)
    setNotice(recoveryCode ? '' : { profile: 'updated', login: 'signedIn', logout: 'signedOut' }[mode])
    return result.user
  }

  const isFavorite = id => favorites.some(item => item.id === id)
  async function toggleFavorite(movie) {
    const { id, title, year } = movie
    const active = isFavorite(id)
    const toggle = items => active ? items.filter(item => item.id !== id) : [movie, ...items]
    if (!ready) return
    if (!user) return setGuestFavorites(toggle)
    if (pending.current.has(id)) return
    pending.current.add(id)
    generation.current++
    try {
      await accountRequest('favorites/' + id, active ? 'DELETE' : 'PUT', { title, year })
      setAccount(previous => previous.user?.id === user.id
        ? { ...previous, favorites: toggle(previous.favorites) } : previous)
    } catch (error) {
      setNotice(error.code)
      if (error.code === 'sessionEnded') setAccount(previous => ({ ...guest, picks: previous.picks }))
    } finally {
      pending.current.delete(id)
    }
  }

  function setPicks(ids) {
    generation.current++
    setAccount(previous => ({ ...previous, picks: ids }))
  }

  return {
    user, ready, picks, setPicks, refresh, form, setForm, submitAccount,
    favorites, isFavorite, toggleFavorite, notice, setNotice,
  }
}
