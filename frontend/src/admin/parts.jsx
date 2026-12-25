import { useId, useState } from 'react'
import { api, picture } from '../api.js'
import { Problem } from '../components/ui.jsx'

/** Shrinks a photo in the browser, so the shop stays fast and uploads work on slow networks. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('This file is not a picture we can read. Use JPG, PNG or WebP.')
  })
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
}

export function PicturePicker({ label, value, onChange }) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const upload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const { url } = await api.post('/admin/media', await shrink(file))
      onChange(url)
    } catch (problem) {
      setError(problem.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="field picture">
      <label htmlFor={id}>{label}</label>
      <div className="row">
        {value && <img src={picture(value)} alt="" width="72" height="90" />}
        <div>
          <input id={id} type="file" accept="image/*" disabled={busy} onChange={upload} />
          {busy && <small role="status">Uploading</small>}
          {value && <button type="button" className="link" onClick={() => onChange('')}>Remove picture</button>}
        </div>
      </div>
      <Problem>{error}</Problem>
    </div>
  )
}

/** A delete button that asks once more before it acts. */
export function ConfirmButton({ children, question, onConfirm }) {
  const [asking, setAsking] = useState(false)
  if (!asking) return <button type="button" className="link" onClick={() => setAsking(true)}>{children}</button>
  return <span className="row">{question} <button type="button" className="btn small" onClick={() => { setAsking(false); onConfirm() }}>{children}</button><button type="button" className="btn small ghost" onClick={() => setAsking(false)}>Keep</button></span>
}

export function Table({ head, children }) {
  return <div className="table"><table><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
}

export const toNumber = (text) => (text === '' || text === null ? null : Number(text))
