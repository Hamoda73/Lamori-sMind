import { useState } from 'react'
import { Camera, CornerUpLeft, Mic, Pencil, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { DoodlePad } from './DoodlePad'
import { PhotoPicker } from './PhotoPicker'
import { VoiceRecorder } from './VoiceRecorder'

export type ReplyTarget = { type: string; id: string | null; preview: string }

type Props = {
  userId: string
  partnerId: string
  partnerName: string
  target: ReplyTarget
}

type Panel = 'none' | 'photo' | 'doodle' | 'voice'
type Media = { blob: Blob; kind: 'photo' | 'doodle' | 'voice' }

function ext(type: string) {
  if (type.includes('jpeg')) return 'jpg'
  if (type.includes('png')) return 'png'
  if (type.includes('webm')) return 'webm'
  if (type.includes('mp4')) return 'm4a'
  return 'bin'
}

export function ReplyBox({ userId, partnerId, partnerName, target }: Props) {
  const [open, setOpen] = useState(false)
  const [body, setBody] = useState('')
  const [panel, setPanel] = useState<Panel>('none')
  const [media, setMedia] = useState<Media | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  function choose(next: Panel) {
    setMedia(null)
    setPanel(panel === next ? 'none' : next)
  }

  async function send() {
    if (!supabase) return
    const text = body.trim()
    if (!text && !media) {
      setError('Add a few words, a photo, a doodle or a voice note.')
      return
    }
    setBusy(true)
    setError('')

    let mediaPath: string | null = null
    if (media) {
      const path = `${userId}/${crypto.randomUUID()}.${ext(media.blob.type)}`
      const upload = await supabase.storage
        .from('talk-media')
        .upload(path, media.blob, { contentType: media.blob.type.split(';')[0] || undefined })
      if (upload.error) {
        setBusy(false)
        setError('The attachment didn’t upload. Try again?')
        return
      }
      mediaPath = path
    }

    const { error: failure } = await supabase.from('talk_messages').insert({
      sender_id: userId,
      recipient_id: partnerId,
      kind: media ? media.kind : 'text',
      body: text || null,
      media_path: mediaPath,
      no_reply_needed: true,
      status: 'sent',
      deliver_at: new Date(Date.now() - 5000).toISOString(),
      reply_to_type: target.type,
      reply_to_id: target.id,
      reply_preview: target.preview.slice(0, 140),
    })

    setBusy(false)
    if (failure) {
      if (mediaPath) await supabase.storage.from('talk-media').remove([mediaPath])
      setError('Couldn’t send that. Try again?')
      return
    }
    setSent(true)
    setOpen(false)
    setBody('')
    setMedia(null)
    setPanel('none')
  }

  if (sent && !open) {
    return <small className="reply-done">Sent to {partnerName}’s later box.</small>
  }

  if (!open) {
    return (
      <button type="button" className="reply-open" onClick={() => setOpen(true)}>
        <CornerUpLeft size={14} aria-hidden="true" /> Reply
      </button>
    )
  }

  return (
    <div className="reply-box">
      <p className="talk-preview">
        Replying to: <em>{target.preview}</em>
      </p>
      <textarea
        className="talk-input"
        rows={3}
        maxLength={2000}
        placeholder={`Say something to ${partnerName}…`}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        aria-label="Your reply"
      />
      <div className="chip-row">
        <button type="button" className={`chip${panel === 'photo' ? ' chip--on' : ''}`} aria-pressed={panel === 'photo'} onClick={() => choose('photo')}>
          <Camera size={15} aria-hidden="true" /> Photo
        </button>
        <button type="button" className={`chip${panel === 'doodle' ? ' chip--on' : ''}`} aria-pressed={panel === 'doodle'} onClick={() => choose('doodle')}>
          <Pencil size={15} aria-hidden="true" /> Doodle
        </button>
        <button type="button" className={`chip${panel === 'voice' ? ' chip--on' : ''}`} aria-pressed={panel === 'voice'} onClick={() => choose('voice')}>
          <Mic size={15} aria-hidden="true" /> Voice
        </button>
      </div>
      {panel === 'photo' && <PhotoPicker onChange={(blob) => setMedia(blob ? { blob, kind: 'photo' } : null)} />}
      {panel === 'doodle' && <DoodlePad onChange={(blob) => setMedia(blob ? { blob, kind: 'doodle' } : null)} />}
      {panel === 'voice' && <VoiceRecorder onChange={(blob) => setMedia(blob ? { blob, kind: 'voice' } : null)} />}
      {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}
      <div className="composer__actions">
        <button className="login-submit" type="button" disabled={busy} onClick={send}>
          <span>{busy ? 'Sending…' : 'Send reply'}</span>
          <Send size={18} aria-hidden="true" />
        </button>
        <button className="sign-out__button" type="button" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  )
}