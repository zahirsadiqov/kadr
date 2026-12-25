import { useEffect, useRef, useState } from 'react'
import { Search, ShieldCheck } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

function ConfirmChange({ change, cancel, confirm, busy, error }) {
  const { t } = useLibrary()
  const a = t.account
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog className="confirm-dialog" ref={ref} aria-labelledby="confirm-action"
      onCancel={event => { event.preventDefault(); if (!busy) cancel() }}>
      <h2 id="confirm-action">{a[change.action]}</h2>
      <p>{change.member.email}</p>
      <p>{a.endsSession}</p>
      {error && <p role="alert">{error}</p>}
      <div>
        <button className="button" disabled={busy} onClick={cancel}>{a.cancel}</button>
        <button className="button primary" disabled={busy} onClick={confirm}>{a.confirm}</button>
      </div>
    </dialog>
  )
}

export function Members({ members, onEdit, busy, error }) {
  const { user, t, lang } = useLibrary()
  const a = t.account
  const [filter, setFilter] = useState('')
  const [change, setChange] = useState(null)
  const query = filter.trim().toLowerCase()
  const filtered = members.filter(m => (m.name + ' ' + m.email).toLowerCase().includes(query))

  async function confirm() {
    if (await onEdit(change.member.id, change.patch)) setChange(null)
  }

  return <>
    <label className="input-wrap admin-search"><Search size={18} />
      <input type="search" placeholder={a.findMember} aria-label={a.findMember}
        onChange={event => setFilter(event.target.value)} value={filter} />
    </label>
    <div className="member-list">
      <div className="member-row member-head">
        <span>{a.member}</span><span>{a.role}</span><span>{a.status}</span>
        <span>{a.joined}</span><span>{a.manage}</span>
      </div>
      {filtered.map(m => {
        const admin = m.role === 'admin'
        const self = m.id === user.id
        const roleAction = admin ? 'demote' : 'promote'
        const accessAction = m.blocked ? 'unblock' : 'block'
        return <div key={m.id} className="member-row">
          <div className="member-identity">
            <span className="avatar">{Array.from(m.name)[0].toUpperCase()}</span>
            <div className="identity">
              <strong>{m.name}{self && ' · ' + a.you}</strong>
              <span title={m.email}>{m.email}</span>
            </div>
          </div>
          <span className="member-role">{admin && <ShieldCheck size={15} />}{admin ? a.admin : a.member}</span>
          <span className={'member-status' + (m.blocked ? ' blocked' : '')}>{m.blocked ? a.blocked : a.active}</span>
          <span className="member-date">{new Date(m.createdAt).toLocaleDateString(lang)}</span>
          {!self && <div className="member-actions">
            {!m.blocked && <button onClick={() => setChange({
              member: m, action: roleAction, patch: { role: admin ? 'user' : 'admin' },
            })}>{a[roleAction]}</button>}
            <button onClick={() => setChange({
              member: m, action: accessAction, patch: { blocked: !m.blocked },
            })}>{a[accessAction]}</button>
          </div>}
        </div>
      })}
      {!filtered.length && <p className="admin-no-results">{a.noMember}</p>}
    </div>
    {change && <ConfirmChange change={change} cancel={() => setChange(null)}
      confirm={confirm} busy={busy} error={error} />}
  </>
}
