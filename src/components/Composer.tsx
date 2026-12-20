// src/components/Composer.tsx
import { useState } from 'react'
import { Camera, Mic, Pencil, Save, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { backPresets, formatWhen, starters, type Starter } from '../utils/talk'
import type { TalkMessage } from '../utils/talkMessage'
import { DoodlePad } from './DoodlePad'
import { PhotoPicker } from './PhotoPicker'
import { VoiceRecorder } from './VoiceRecorder'

type Props = {
  userId: string
  partnerId: string
  partnerName: string
  draft: TalkMessage | null
  onClose: () => void
  onSaved: (message: string) => void
}

type Media = { blob: Blob; kind: 'voice' | 'doodle' | 'photo' }
type When = '' | 'tonight' | 'tomorrow' | 'custom'
type Panel = 'none' | 'voice' | 'doodle' | 'photo'

function extFor(type: string) {
  if (type.includes('jpeg')) return 'jpg'
  if (type.includes('mp4')) return 'm4a'
  if (type.includes('webm')) return 'webm'
  if (type.includes('png')) return 'png'
  return 'bin'
}

export function Composer({ userId, partnerId, partnerName, draft, onClose, onSaved }: Props) {
  const [body, setBody] = useState(draft?.body ?? '')
  const [noReply, setNoReply] = useState(draft?.no_reply_needed ?? true)
  const [starterId, setStarterId] = useState<string | null>(null)
  const [panel, setPanel] = useState<Panel>('none')
  const [media, setMedia] = useState<Media | null>(null)
  const [keepOld, setKeepOld] = useState(Boolean(draft?.media_path))
  const [when, setWhen] = useState<When>('')
  const [custom, setCustom] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const starter = starters.find((s) => s.id === starterId)
  const laterPresets = backPresets().filter((p) => p.id === 'tonight' || p.id === 'tomorrow')

  function pickStarter(s: Starter) {
    setStarterId(s.id)
    setBody((prev) => (prev.trim() ? `${prev.trimEnd()}\n${s.text} ` : `${s.text} `))
  }

  function addEnding(ending: string) {
    setBody((prev) => `${prev.trimEnd()} ${ending}`.trim())
  }

  function openPanel(next: Exclude<Panel, 'none'>) {
    setMedia(null)
    setPanel(panel === next ? 'none' : next)
  }

  function deliverAt(): string {
    if (when === 'custom') return new Date(custom).toISOString()
    const preset = laterPresets.find((p) => p.id === when)
    if (preset) return preset.at.toISOString()
    return new Date(Date.now() - 5000).toISOString() // now (a few seconds back so the server clock agrees)
  }

  async function submit(asDraft: boolean) {
    if (!supabase) return
    const text = body.trim()
    const hasMedia = Boolean(media) || (keepOld && Boolean(draft?.media_path))
    if (!text && !hasMedia) {
      setError('Add some words, a photo, a voice note or a doodle first.')
      return
    }
    if (!asDraft && when === 'custom' && !custom) {
      setError('Pick a time, or choose another option.')
      return
    }
    setBusy(true)
    setError('')

    let mediaPath = keepOld ? draft?.media_path ?? null : null
    let kind: TalkMessage['kind'] = keepOld && draft?.media_path ? draft.kind : 'text'

    if (media) {
      const path = `${userId}/${crypto.randomUUID()}.${extFor(media.blob.type)}`
      const upload = await supabase.storage
        .from('talk-media')
        .upload(path, media.blob, { contentType: media.blob.type.split(';')[0] || undefined })
      if (upload.error) {
        setBusy(false)
        setError('The attachment didn’t upload. Try again?')
        return
      }
      mediaPath = path
      kind = media.kind
    }

    const deliver = asDraft ? null : deliverAt()
    const payload = {
      recipient_id: partnerId,
      kind,
      body: text || null,
      media_path: mediaPath,
      no_reply_needed: noReply,
      status: asDraft ? 'draft' : 'sent',
      deliver_at: deliver,
    }
    const { error: failure } = draft
      ? await supabase.from('talk_messages').update(payload).eq('id', draft.id)
      : await supabase.from('talk_messages').insert({ sender_id: userId, ...payload })

    setBusy(false)
    if (failure) {
      setError('Couldn’t save that. Try again?')
      return
    }
    if (asDraft) onSaved('Saved to drafts. No rush.')
    else if (when) onSaved(`Scheduled. It will show up for ${partnerName} ${formatWhen(deliver ?? '')}.`)
    else onSaved(`Sent. It will wait in ${partnerName}’s later box.`)
  }

  return (
    <section className="composer send-box" aria-label="Write a message">
      <p className="talk-preview">
        Messages wait in {partnerName}’s later box until they choose to open them. You won’t see whether
        they’ve been opened, and that’s on purpose.
      </p>

      <p className="talk-label">Not sure how to start?</p>
      <div className="chip-row">
        {starters.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`chip${starterId === s.id ? ' chip--on' : ''}`}
            onClick={() => pickStarter(s)}
          >
            {s.text}
          </button>
        ))}
      </div>
      {starter && (
        <div className="chip-row" aria-label="Ways to finish it">
          {starter.endings.map((ending) => (
            <button key={ending} type="button" className="chip" onClick={() => addEnding(ending)}>
              + {ending}
            </button>
          ))}
        </div>
      )}

      <label htmlFor="composer-body">Your words</label>
      <textarea
        id="composer-body"
        className="talk-input"
        rows={5}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />

      <div className="chip-row">
        <button type="button" className={`chip${panel === 'photo' ? ' chip--on' : ''}`} aria-pressed={panel === 'photo'} onClick={() => openPanel('photo')}>
          <Camera size={15} aria-hidden="true" /> Photo
        </button>
        <button type="button" className={`chip${panel === 'voice' ? ' chip--on' : ''}`} aria-pressed={panel === 'voice'} onClick={() => openPanel('voice')}>
          <Mic size={15} aria-hidden="true" /> Voice note
        </button>
        <button type="button" className={`chip${panel === 'doodle' ? ' chip--on' : ''}`} aria-pressed={panel === 'doodle'} onClick={() => openPanel('doodle')}>
          <Pencil size={15} aria-hidden="true" /> Doodle
        </button>
      </div>
      {panel === 'photo' && (
        <PhotoPicker
          onChange={(blob) => {
            if (blob) setKeepOld(false)
            setMedia(blob ? { blob, kind: 'photo' } : null)
          }}
        />
      )}
      {panel === 'voice' && (
        <VoiceRecorder
          onChange={(blob) => {
            if (blob) setKeepOld(false)
            setMedia(blob ? { blob, kind: 'voice' } : null)
          }}
        />
      )}
      {panel === 'doodle' && (
        <DoodlePad
          onChange={(blob) => {
            if (blob) setKeepOld(false)
            setMedia(blob ? { blob, kind: 'doodle' } : null)
          }}
        />
      )}
      {keepOld && draft?.media_path && !media && (
        <p className="talk-preview">
          A {draft.kind === 'voice' ? 'voice note' : draft.kind === 'photo' ? 'photo' : 'doodle'} is attached.{' '}
          <button type="button" className="text-link" onClick={() => setKeepOld(false)}>Remove it</button>
        </p>
      )}

      <label className="talk-check">
        <input type="checkbox" checked={noReply} onChange={(event) => setNoReply(event.target.checked)} />
        <span>No reply needed</span>
      </label>

      <p className="talk-label">When should it arrive?</p>
      <div className="chip-row">
        <button type="button" className={`chip${when === '' ? ' chip--on' : ''}`} aria-pressed={when === ''} onClick={() => setWhen('')}>
          right away
        </button>
        {laterPresets.map((p) => (
          <button key={p.id} type="button" className={`chip${when === p.id ? ' chip--on' : ''}`} aria-pressed={when === p.id} onClick={() => setWhen(p.id as When)}>
            {p.label}
          </button>
        ))}
        <button type="button" className={`chip${when === 'custom' ? ' chip--on' : ''}`} aria-pressed={when === 'custom'} onClick={() => setWhen('custom')}>
          pick a time
        </button>
      </div>
      {when === 'custom' && (
        <input className="talk-input" type="datetime-local" value={custom} onChange={(event) => setCustom(event.target.value)} aria-label="Pick a time" />
      )}

      {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

      <div className="composer__actions">
        <button className="login-submit" type="button" disabled={busy} onClick={() => submit(false)}>
          <span>{busy ? 'Saving…' : when ? 'Schedule it' : 'Send'}</span>
          <Send size={18} aria-hidden="true" />
        </button>
        <button className="sign-out__button" type="button" disabled={busy} onClick={() => submit(true)}>
          <Save size={16} aria-hidden="true" /> Save as draft
        </button>
        <button className="sign-out__button" type="button" onClick={onClose}>Close</button>
      </div>
    </section>
  )
}