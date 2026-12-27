import { useState } from 'react'
import { Check, Copy, Download, ShieldCheck } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

export function RecoveryCode({ onClose }) {
  const { form, t } = useLibrary()
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const a = t.account

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(form.code)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  return <div className="backup-panel">
    <ShieldCheck className="backup-icon" size={36} />
    <h2 id="auth-heading">{form.reset ? a.resetDone : a.saveCode}</h2>
    <p>{a.codeHint}</p>
    <code>{form.code}</code>
    <div className="backup-actions">
      <button type="button" onClick={copyCode}>
        {copied ? <Check size={17} /> : <Copy size={17} />}{copied ? a.copied : a.copy}
      </button>
      <a download="kadr-recovery.txt" href={'data:text/plain;charset=utf-8,' + encodeURIComponent('Kadr\n' + form.code + '\n')}>
        <Download size={17} />{a.download}
      </a>
    </div>
    {copyError && <p role="alert">{a.copyManually}</p>}
    <button className="button primary" onClick={onClose}>{form.reset ? a.login : a.savedCode}</button>
  </div>
}
