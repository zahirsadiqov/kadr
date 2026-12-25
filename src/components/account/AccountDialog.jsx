import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound, X } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

function PasswordField({ label, name = 'password', creating }) {
  const [shown, setShown] = useState(false)
  const { t } = useLibrary()
  const a = t.account
  return (
    <div className="field">
      <label htmlFor={'account-' + name}>{label}</label>
      <div className="input-wrap">
        <LockKeyhole size={18} />
        <input id={'account-' + name} type={shown ? 'text' : 'password'} name={name}
          required maxLength={128} minLength={creating ? 10 : 1}
          autoComplete={creating ? 'new-password' : 'current-password'}
          placeholder={creating ? a.passwordHint : '••••••••••'} />
        <button type="button" aria-label={shown ? a.hide : a.show} onClick={() => setShown(!shown)}>
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}

export function AccountDialog({ navigate }) {
  const { form, setForm, submitAccount, user, t, refresh } = useLibrary()
  const { mode, invite } = form
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [change, setChange] = useState(false)
  const ref = useRef()
  const registering = mode === 'register'
  const editing = mode === 'profile'
  const a = t.account
  const heading = editing ? a.settings : registering ? a.create : a.welcome

  useEffect(() => {
    const element = ref.current
    element.showModal()
    document.body.classList.add('dialog-open')
    return () => {
      element.close()
      document.body.classList.remove('dialog-open')
    }
  }, [])

  useEffect(() => {
    if (editing && !user) setForm(null)
  }, [editing, user, setForm])

  function close() {
    if (!busy) setForm(null)
  }

  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await submitAccount(mode, { ...fields, invite })
      if (invite) navigate('admin')
    } catch (error) {
      setError(a[error.code] || a.serverError)
      if (error.code === 'sessionEnded') refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog className="account-dialog" ref={ref} aria-labelledby="auth-heading"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === ref.current) close() }}>
      <div className="auth-body">
        <div className="auth-art" aria-hidden="true">
          <div className="brand"><img src="/kadr.svg" alt="" />Kadr</div>
        </div>
        <button className="icon-button auth-close" aria-label={t.close} onClick={close} disabled={busy}>
          <X size={19} />
        </button>
        <form onSubmit={submit} key={mode}>
          {invite && <div className="setup-label"><ShieldCheck size={18} />{a.setup}</div>}
          <h2 id="auth-heading">{heading}</h2>
          <p>{editing ? user?.email : invite ? a.setupIntro : a.intro}</p>
          {(registering || editing) && <div className="field">
            <label htmlFor="account-name">{a.name}</label>
            <div className="input-wrap"><UserRound size={18} />
              <input id="account-name" name="name" required autoComplete="name" maxLength={50}
                defaultValue={editing ? user?.name : ''} placeholder={a.nameHint} />
            </div>
          </div>}
          {!editing && <div className="field">
            <label htmlFor="account-email">{a.email}</label>
            <div className="input-wrap"><Mail size={18} />
              <input id="account-email" name="email" type="email" required autoComplete="username"
                placeholder="name@example.com" maxLength={254} />
            </div>
          </div>}
          {editing && <label className="password-option">
            <input type="checkbox" checked={change} onChange={event => setChange(event.target.checked)} />
            {a.changePassword}
          </label>}
          {editing && change && <PasswordField name="current" label={a.currentPassword} />}
          {(!editing || change) && <PasswordField label={editing ? a.newPassword : a.password}
            creating={editing || registering} />}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? t.loading : editing ? a.save : a[mode]}
          </button>
          {!editing && <div className="auth-switch">
            {registering ? a.existing : a.noAccount}{' '}
            <button type="button" disabled={busy} onClick={() => {
              setError('')
              setForm({ mode: registering ? 'login' : 'register', invite })
            }}>{registering ? a.login : a.register}</button>
          </div>}
        </form>
      </div>
    </dialog>
  )
}
