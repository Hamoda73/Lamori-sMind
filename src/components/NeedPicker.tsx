// src/components/NeedPicker.tsx
import { useState } from 'react'
import { Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { backPresets, type Option } from '../utils/talk'

type Props = {
  options: Record<string, Option>
  userId: string | null
  partnerId: string | null
  partnerName: string
  onSent: () => void
}

export function NeedPicker({ options, userId, partnerId, partnerName, onSent }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [presetId, setPresetId] = useState('')
  const [custom, setCustom] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const option = picked ? options[picked] : null
  const timeReady = presetId === 'custom' ? Boolean(custom) : Boolean(presetId)
  const canSend =
    Boolean(supabase && userId && partnerId && picked) &&
    (option?.time !== 'required' || timeReady) &&
    status !== 'sending'

  function choose(key: string) {
    setPicked(picked === key ? null : key)
    setPresetId('')
    setCustom('')
    setStatus('idle')
  }

  async function send() {
    if (!supabase || !userId || !partnerId || !picked) return
    setStatus('sending')
    let backAt: string | null = null
    if (presetId === 'custom' && custom) backAt = new Date(custom).toISOString()
    else if (presetId) backAt = backPresets().find((p) => p.id === presetId)?.at.toISOString() ?? null

    const { error } = await supabase.from('needs').insert({
      sender_id: userId,
      recipient_id: partnerId,
      kind: picked,
      note: note.trim() || null,
      back_at: option?.time ? backAt : null,
    })
    if (error) return setStatus('error')
    setStatus('sent')
    setPicked(null)
    setNote('')
    setPresetId('')
    setCustom('')
    onSent()
  }

  return (
    <>
      {!partnerId && <p className="auth-message auth-message--error">Your accounts aren’t linked yet.</p>}
      <div className="signal-grid">
        {Object.entries(options).map(([key, item]) => (
          <button
            key={key}
            type="button"
            className={`signal${picked === key ? ' signal--on' : ''}`}
            aria-pressed={picked === key}
            onClick={() => choose(key)}
          >
            <span aria-hidden="true">{item.symbol}</span>
            {item.label}
          </button>
        ))}
      </div>

      {option && picked && (
        <div className="send-box">
          <p className="talk-preview">
            {partnerName} will see: <em>{option.hint}</em>
          </p>

          {option.time && (
            <div className="talk-times">
              <p className="talk-label">
                {option.timeLabel ?? 'Around…'}
                {option.time === 'optional' ? ' (optional)' : ''}
              </p>
              <div className="chip-row">
                {backPresets().map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`chip${presetId === preset.id ? ' chip--on' : ''}`}
                    aria-pressed={presetId === preset.id}
                    onClick={() => setPresetId(presetId === preset.id ? '' : preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`chip${presetId === 'custom' ? ' chip--on' : ''}`}
                  aria-pressed={presetId === 'custom'}
                  onClick={() => setPresetId(presetId === 'custom' ? '' : 'custom')}
                >
                  pick a time
                </button>
              </div>
              {presetId === 'custom' && (
                <input
                  className="talk-input"
                  type="datetime-local"
                  value={custom}
                  onChange={(event) => setCustom(event.target.value)}
                  aria-label="Pick a time"
                />
              )}
            </div>
          )}

          <label htmlFor="need-note">A few words (optional)</label>
          <textarea
            id="need-note"
            className="talk-input"
            maxLength={280}
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <button className="login-submit" type="button" onClick={send} disabled={!canSend}>
            <span>{status === 'sending' ? 'Sending…' : `Send “${option.label}”`}</span>
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      {status === 'sent' && <p className="auth-message auth-message--success" role="status">Sent. That’s all you had to do.</p>}
      {status === 'error' && <p className="auth-message auth-message--error" role="alert">That didn’t go through. Try again?</p>}
    </>
  )
}