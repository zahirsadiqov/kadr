import { useRef } from 'react'
import { Camera, Trash2 } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'

async function resizePhoto(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size > 15 * 1024 * 1024) {
    throw new Error('Invalid image')
  }
  const image = new Image()
  const url = URL.createObjectURL(file)
  try {
    image.src = url
    await image.decode()
    const width = image.naturalWidth
    const height = image.naturalHeight
    const side = Math.min(width, height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 192
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#242431'
    ctx.fillRect(0, 0, 192, 192)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, 0, 0, 192, 192)
    return canvas.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function Avatar({ name, photo }) {
  return <span className="avatar" aria-hidden="true">
    {photo ? <img src={photo} alt="" /> : Array.from(name)[0]?.toUpperCase()}
  </span>
}

export function AvatarEditor({ value, onChange, setBusy, busy, setError }) {
  const { user, t } = useLibrary()
  const input = useRef()
  const a = t.account
  const photo = value === undefined ? user.avatar : value

  async function select(event) {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ''
    setBusy(true)
    setError('')
    try {
      onChange(await resizePhoto(file))
    } catch {
      setError(a.badAvatar)
    } finally {
      setBusy(false)
    }
  }

  return <div className="avatar-editor">
    <Avatar name={user.name} photo={photo} />
    <div>
      <input ref={input} type="file" accept="image/*" hidden onChange={select} aria-label={a.choosePhoto} />
      <button type="button" disabled={busy} onClick={() => input.current.click()}>
        <Camera size={18} />{photo ? a.changePhoto : a.choosePhoto}
      </button>
      {photo && <button type="button" disabled={busy} onClick={() => onChange(null)}>
        <Trash2 size={16} />{a.removePhoto}
      </button>}
    </div>
  </div>
}
