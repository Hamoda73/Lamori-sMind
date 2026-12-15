// src/pages/WeeklyPage.tsx
import { useCallback, useEffect, useRef, useState } from 'react'
import { Eye, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { TalkHeader } from '../components/TalkHeader'
import { weekKey, weeklyPrompts, type WeeklyPrompt } from '../utils/talk'

type Row = { id: string; user_id: string; week: string; prompt: WeeklyPrompt; answer: string; shared: boolean }
type Draft = Record<WeeklyPrompt, { text: string; shared: boolean }>

const blank = (): Draft => ({
  rose: { text: '', shared: false },
  thorn: { text: '', shared: false },
  bud: { text: '', shared: false },
  ask: { text: '', shared: false },
})

export function WeeklyPage() {
  const { userId, partnerName } = usePartner()
  const [rows, setRows] = useState<Row[]>([])
  const [draft, setDraft] = useState<Draft>(blank)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const filled = useRef(false)
  const week = weekKey()

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('weekly_answers').select('*').eq('week', week)
    const list = (data as Row[]) ?? []
    setRows(list)
    if (!filled.current) {
      filled.current = true
      const next = blank()
      for (const row of list) if (row.user_id === userId) next[row.prompt] = { text: row.answer, shared: row.shared }
      setDraft(next)
    }
  }, [userId, week])

  useEffect(() => {
    void load()
  }, [load])

  async function save() {
    if (!supabase || !userId) return
    setStatus('saving')
    const keep = weeklyPrompts
      .filter((p) => draft[p.id].text.trim())
      .map((p) => ({
        user_id: userId,
        week,
        prompt: p.id,
        answer: draft[p.id].text.trim(),
        shared: draft[p.id].shared,
        updated_at: new Date().toISOString(),
      }))
    const clear = weeklyPrompts.filter((p) => !draft[p.id].text.trim()).map((p) => p.id)

    const upsert = keep.length
      ? await supabase.from('weekly_answers').upsert(keep, { onConflict: 'user_id,week,prompt' })
      : { error: null }
    const removal = clear.length
      ? await supabase.from('weekly_answers').delete().eq('user_id', userId).eq('week', week).in('prompt', clear)
      : { error: null }

    if (upsert.error || removal.error) return setStatus('error')
    setStatus('saved')
    void load()
  }

  const theirs = rows.filter((r) => r.user_id !== userId)

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="two minutes, once a week"
        title="Weekly check-in"
        sub="Answer what you like and skip the rest. Everything stays private unless you tick “share”."
      />

      <section className="day-section">
        {weeklyPrompts.map((prompt) => (
          <div className="weekly-prompt" key={prompt.id}>
            <label htmlFor={`weekly-${prompt.id}`}>{prompt.label}</label>
            <textarea
              id={`weekly-${prompt.id}`}
              className="talk-input"
              rows={3}
              maxLength={1500}
              placeholder={prompt.placeholder}
              value={draft[prompt.id].text}
              onChange={(event) => {
                setStatus('idle')
                setDraft((prev) => ({ ...prev, [prompt.id]: { ...prev[prompt.id], text: event.target.value } }))
              }}
            />
            <button
              type="button"
              className={`talk-toggle${draft[prompt.id].shared ? ' is-on' : ''}`}
              aria-pressed={draft[prompt.id].shared}
              onClick={() => {
                setStatus('idle')
                setDraft((prev) => ({ ...prev, [prompt.id]: { ...prev[prompt.id], shared: !prev[prompt.id].shared } }))
              }}
            >
              {draft[prompt.id].shared ? <Eye size={15} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
              {draft[prompt.id].shared ? `Shared with ${partnerName}` : 'Only me'}
            </button>
          </div>
        ))}
        <button className="login-submit" type="button" onClick={save} disabled={status === 'saving'}>
          <span>{status === 'saving' ? 'Saving…' : 'Save this week'}</span>
        </button>
        {status === 'saved' && <p className="auth-message auth-message--success" role="status">Saved. See you next week, or not. Both are fine.</p>}
        {status === 'error' && <p className="auth-message auth-message--error" role="alert">Couldn’t save. Try again?</p>}
      </section>

      <section className="day-section" aria-labelledby="weekly-theirs">
        <h2 id="weekly-theirs">What {partnerName} shared this week</h2>
        {theirs.length === 0 ? (
          <p className="day-section__sub">Nothing shared yet.</p>
        ) : (
          weeklyPrompts.map((p) => {
            const row = theirs.find((r) => r.prompt === p.id)
            if (!row) return null
            return (
              <article className="qa" key={p.id}>
                <p className="qa__who">{p.label}</p>
                <p>{row.answer}</p>
              </article>
            )
          })
        )}
      </section>
    </div>
  )
}