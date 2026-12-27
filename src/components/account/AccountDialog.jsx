import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRound, X } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import { AvatarEditor } from './Avatar.jsx'
import { RecoveryCode } from './RecoveryCode.jsx'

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
  const [avatar, setAvatar] = useState()
  const ref = useRef()
  const registering = mode === 'register'
  const editing = mode === 'profile'
  const recovering = mode === 'recover'
  const generate = mode === 'recovery-code'
  const login = mode === 'login'
  const a = t.account
  const heading = { profile: a.settings, register: a.create, login: a.welcome, recover: a.recover, 'recovery-code': a.codeTitle }[mode]
  const intro = recovering ? a.recoverIntro : generate ? a.replaceHint
    : editing ? user?.email : invite ? a.setupIntro : a.intro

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
    if ((editing || generate) && !user) setForm(null)
  }, [editing, generate, user, setForm])

  function close() {
    if (!busy) setForm(form.reset ? { mode: 'login', email: form.email } : null)
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    if (recovering && fields.password !== fields.confirm) {
      setError(a.mismatch)
      return
    }
    delete fields.confirm
    setBusy(true)
    setError('')
    try {
      await submitAccount(mode, { ...fields, invite, avatar })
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
        {mode === 'backup' ? <RecoveryCode onClose={close} /> : <form onSubmit={submit}>
          {invite && <div className="setup-label"><ShieldCheck size={18} />{a.setup}</div>}
          <h2 id="auth-heading">{heading}</h2>
          <p>{intro}</p>
          {editing && user && <AvatarEditor value={avatar} onChange={setAvatar} setError={setError}
            busy={busy} setBusy={setBusy} />}
          {(registering || editing) && <div className="field">
            <label htmlFor="account-name">{a.name}</label>
            <div className="input-wrap"><UserRound size={18} />
              <input id="account-name" name="name" required autoComplete="name" maxLength={50}
                defaultValue={editing ? user?.name : ''} placeholder={a.nameHint} />
            </div>
          </div>}
          {(login || registering || recovering) && <div className="field">
            <label htmlFor="account-email">{a.email}</label>
            <div className="input-wrap"><Mail size={18} />
              <input id="account-email" name="email" type="email" required autoComplete="username"
                defaultValue={form.email || ''} placeholder="name@example.com" maxLength={254} />
            </div>
          </div>}
          {recovering && <div className="field">
            <label htmlFor="recovery-code">{a.codeTitle}</label>
            <div className="input-wrap"><KeyRound size={18} />
              <input id="recovery-code" name="code" type="text" required maxLength={64}
                autoComplete="one-time-code" spellCheck={false} placeholder="XXXX-XXXX-…" />
            </div>
          </div>}
          {editing && <label className="password-option">
            <input type="checkbox" checked={change} onChange={event => setChange(event.target.checked)} />
            {a.changePassword}
          </label>}
          {(generate || change) && <PasswordField name="current" label={a.currentPassword} />}
          {!generate && (!editing || change) && <PasswordField label={editing || recovering ? a.newPassword : a.password}
            creating={!login} />}
          {recovering && <PasswordField name="confirm" label={a.repeatPassword} creating />}
          {login && !invite && <button type="button" className="forgot-link" disabled={busy}
            onClick={() => setForm({ mode: 'recover', email: ref.current.querySelector('[name=email]').value })}>
            {a.forgot}
          </button>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? t.loading : editing ? a.save : generate ? a.makeCode : a[mode]}
          </button>
          {editing && <button type="button" className="code-link" disabled={busy}
            onClick={() => setForm({ mode: 'recovery-code' })}><KeyRound size={17} />{a.makeCode}</button>}
          {(recovering || generate) && <div className="auth-switch">
            <button type="button" disabled={busy} onClick={() => setForm({ mode: generate ? 'profile' : 'login', email: form.email })}>
              {generate ? a.settings : a.login}
            </button>
          </div>}
          {(login || registering) && <div className="auth-switch">
            {registering ? a.existing : a.noAccount}{' '}
            <button type="button" disabled={busy} onClick={() => {
              setError('')
              setForm({ mode: registering ? 'login' : 'register', invite })
            }}>{registering ? a.login : a.register}</button>
          </div>}
        </form>}
      </div>
    </dialog>
  )
}
