import { ChevronDown, Heart, LogOut, ShieldCheck, UserRound, UserRoundCog } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { Avatar } from './Avatar.jsx'

export function AccountMenu({ expanded, toggle, close, navigate }) {
  const { user, t, ready, setForm, submitAccount, setNotice } = useLibrary()
  const a = t.account

  function show(mode) {
    close()
    setForm({ mode })
  }

  async function signOut() {
    close()
    try {
      await submitAccount('logout')
      navigate('home')
    } catch (error) {
      setNotice(error.code)
    }
  }

  if (!user) return (
    <button className="login-link" aria-label={a.login} onClick={() => show('login')} disabled={!ready}>
      <UserRound size={18} /><span>{a.login}</span>
    </button>
  )
  return (
    <div className="dropdown account-menu">
      <button className="profile-toggle" aria-label={a.profile} aria-expanded={expanded} onClick={toggle}>
        <Avatar name={user.name} photo={user.avatar} />
        <ChevronDown size={15} />
      </button>
      {expanded && <div className="dropdown-panel profile-panel">
        <button className="profile-entry" onClick={() => show('profile')}>
          <Avatar name={user.name} photo={user.avatar} />
          <span className="identity"><strong>{user.name}</strong><span>{user.email}</span></span>
        </button>
        {user.role === 'admin' && <button onClick={() => navigate('admin')}>
          <ShieldCheck size={18} />{a.adminPanel}</button>}
        <button onClick={() => show('profile')}><UserRoundCog size={18} />{a.settings}</button>
        <button onClick={() => navigate('favorites')}><Heart size={18} />{t.favorites}</button>
        <button onClick={signOut}><LogOut size={18} />{a.logout}</button>
      </div>}
    </div>
  )
}
