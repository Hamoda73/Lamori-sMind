// src/components/VoiceRecorder.tsx
import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'

type Props = { onChange: (blob: Blob | null) => void }
const MAX_SECONDS = 120

export function VoiceRecorder({ onChange }: Props) {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'denied' | 'unsupported'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const [secs, setSecs] = useState(0)
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const chunks = useRef<Blob[]>([])
  const timer = useRef<number | undefined>(undefined)
  const urlRef = useRef<string | null>(null)

  const stop = useCallback(() => {
    window.clearInterval(timer.current)
    if (recorder.current && recorder.current.state === 'recording') recorder.current.stop()
  }, [])

  useEffect(() => {
    if (state === 'recording' && secs >= MAX_SECONDS) stop()
  }, [secs, state, stop])

  useEffect(
    () => () => {
      window.clearInterval(timer.current)
      stream.current?.getTracks().forEach((track) => track.stop())
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  async function start() {
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setState('unsupported')
      return
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = media
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t))
      const rec = new MediaRecorder(media, mime ? { mimeType: mime } : undefined)
      chunks.current = []
      rec.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data)
      }
      rec.onstop = () => {
        media.getTracks().forEach((track) => track.stop())
        const blob = new Blob(chunks.current, { type: rec.mimeType || mime || 'audio/webm' })
        if (urlRef.current) URL.revokeObjectURL(urlRef.current)
        const next = URL.createObjectURL(blob)
        urlRef.current = next
        setUrl(next)
        setState('done')
        onChange(blob)
      }
      rec.start()
      recorder.current = rec
      setSecs(0)
      setState('recording')
      timer.current = window.setInterval(() => setSecs((s) => s + 1), 1000)
    } catch {
      setState('denied')
    }
  }

  function again() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = null
    setUrl(null)
    setState('idle')
    onChange(null)
  }

  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`

  return (
    <div className="voice">
      {state === 'idle' && (
        <button type="button" className="chip chip--on" onClick={start}>
          <Mic size={16} aria-hidden="true" /> Start recording
        </button>
      )}
      {state === 'recording' && (
        <>
          <button type="button" className="chip chip--on" onClick={stop}>
            <Square size={14} aria-hidden="true" /> Stop · {clock}
          </button>
          <span className="voice__live" aria-live="polite">Recording… take your time. Up to 2 minutes.</span>
        </>
      )}
      {state === 'done' && url && (
        <>
          <audio controls src={url} />
          <button type="button" className="sign-out__button" onClick={again}>Record again</button>
        </>
      )}
      {state === 'denied' && <p className="auth-message auth-message--error">The microphone is blocked. You can allow it in your browser’s site settings.</p>}
      {state === 'unsupported' && <p className="auth-message auth-message--error">This browser can’t record audio. Try another one, or write instead.</p>}
    </div>
  )
}