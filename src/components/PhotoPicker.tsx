import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'

type Props = { onChange: (blob: Blob | null) => void }

const MAX_SIDE = 1600

// phone photos are huge; shrink to ~1600px JPEG before uploading
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode failed'))), 'image/jpeg', 0.82),
  )
}

export function PhotoPicker({ onChange }: Props) {
  const [url, setUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const urlRef = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  async function pick(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const blob = await shrink(file)
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const next = URL.createObjectURL(blob)
      urlRef.current = next
      setUrl(next)
      onChange(blob)
    } catch {
      setError('Couldn’t read that photo. Try a different one?')
    } finally {
      setBusy(false)
    }
  }

  function clear() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = null
    setUrl(null)
    onChange(null)
  }

  return (
    <div className="photo-pick">
      {url ? (
        <>
          <img src={url} alt="Your chosen photo" />
          <button type="button" className="sign-out__button" onClick={clear}>
            <X size={15} aria-hidden="true" /> Remove photo
          </button>
        </>
      ) : (
        <label className="chip chip--on">
          <ImagePlus size={16} aria-hidden="true" /> {busy ? 'Getting it ready…' : 'Choose a photo'}
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              void pick(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
      )}
      {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}
    </div>
  )
}