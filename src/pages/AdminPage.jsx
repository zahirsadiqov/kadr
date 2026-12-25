import { useEffect, useState } from 'react'
import { ShieldCheck, Users, UserRoundX, Clapperboard, RefreshCw } from 'lucide-react'
import { Members } from '../components/admin/Members.jsx'
import { Picks } from '../components/admin/Picks.jsx'
import { useLibrary } from '../context/Library.jsx'
import { accountRequest } from '../services/accounts.js'
import '../styles/admin.css'

function Dashboard() {
  const { t, setPicks, picks, refresh } = useLibrary()
  const a = t.account
  const [members, setMembers] = useState(null)
  const [tab, setTab] = useState('members')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  function reload() {
    setMembers(null)
    setError('')
    setAttempt(n => n + 1)
    refresh()
  }

  useEffect(() => {
    let active = true
    accountRequest('admin/users').then(result => {
      if (active) setMembers(result.users)
    }).catch(err => {
      if (!active) return
      setError(a[err.code] || a.serverError)
      if (['sessionEnded', 'forbidden'].includes(err.code)) refresh()
    })
    return () => { active = false }
  }, [attempt, a, refresh])

  async function update(path, method, patch) {
    setBusy(true)
    setError('')
    try {
      const result = await accountRequest(path, method, patch)
      if (result.users) setMembers(result.users)
      if (result.picks) setPicks(result.picks)
      return true
    } catch (err) {
      setError(a[err.code] || a.serverError)
      if (['sessionEnded', 'forbidden'].includes(err.code)) refresh()
      return false
    } finally {
      setBusy(false)
    }
  }

  const metrics = [
    [Users, a.members, members?.length],
    [ShieldCheck, a.staff, members?.filter(m => m.role === 'admin').length],
    [UserRoundX, a.blocked, members?.filter(m => m.blocked).length],
    [Clapperboard, a.picks, picks.length],
  ]
  return <>
    <h1>{a.adminPanel}</h1>
    <div className="admin-metrics">
      {metrics.map(([Icon, title, value]) => <div key={title}>
        <Icon /><span>{title}</span><strong>{value ?? '–'}</strong>
      </div>)}
    </div>
    <div className="admin-tabs">
      {['members', 'picks'].map(id => <button key={id} aria-pressed={id === tab}
        onClick={() => setTab(id)}>{a[id]}</button>)}
      <button className="admin-refresh" title={a.refresh} aria-label={a.refresh} onClick={reload}
        disabled={busy || (!members && !error)}><RefreshCw size={18} /></button>
    </div>
    {error && <p className="form-error" role="alert">{error} <button className="retry"
      onClick={reload}>{t.retry}</button></p>}
    {tab === 'members' && (members
      ? <Members members={members} onEdit={(id, patch) => update('admin/users/' + id, 'PATCH', patch)}
        busy={busy} error={error} />
      : !error && <p>{t.loading}</p>)}
    {tab === 'picks' && <Picks busy={busy}
      onEdit={(id, active) => update('admin/picks', 'PUT', { id, active })} />}
  </>
}

export function AdminPage({ navigate }) {
  const { t, ready, user, setForm } = useLibrary()
  return <div className="container catalog-page admin-page">
    {!ready ? <p>{t.loading}</p> : user?.role === 'admin' ? <Dashboard /> :
      <div className="empty-state">
        <ShieldCheck /><h2>{t.account.adminPanel}</h2>
        <p>{t.account.adminOnly}</p>
        {user ? <button className="button primary" onClick={() => navigate('home')}>{t.home}</button>
          : <button className="button primary" onClick={() => setForm({ mode: 'login' })}>{t.account.login}</button>}
      </div>}
  </div>
}
