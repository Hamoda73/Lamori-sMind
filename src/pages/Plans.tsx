import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'

type Kind = 'movie' | 'call'
type Plan = {
  id: string
  sender_id: string
  kind: Kind
  title: string | null
  note: string | null
  starts_at: string
  status: 'pending' | 'accepted' | 'declined'
}

const when = (iso: string) =>
  new Date(iso).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function PlansPage() {
  const { userId, partnerId, partnerName } = usePartner()
  const [plans, setPlans] = useState<Plan[]>([])
  const [kind, setKind] = useState<Kind>('movie')
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    // keep plans visible for 3 hours after they start
    const from = new Date(Date.now() - 3 * 3600 * 1000).toISOString()
    const { data, error: failure } = await supabase.from('plans').select('*').gte('starts_at', from).order('starts_at')
    if (failure) return setError('Couldn’t load your plans.')
    setPlans((data as Plan[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['plans'], load)

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!supabase || !userId || !partnerId) return
    if (kind === 'movie' && !title.trim()) return setError('What’s the movie called?')
    if (!time || new Date(time).getTime() <= Date.now()) return setError('Pick a time in the future.')
    setBusy(true)
    setError('')
    const { error: failure } = await supabase.from('plans').insert({
      sender_id: userId,
      recipient_id: partnerId,
      kind,
      title: title.trim() || null,
      note: note.trim() || null,
      starts_at: new Date(time).toISOString(),
    })
    setBusy(false)
    if (failure) return setError('That didn’t go through. Try again?')
    setTitle('')
    setTime('')
    setNote('')
    void load()
  }

  async function answer(id: string, status: 'accepted' | 'declined') {
    if (!supabase) return
    const { error: failure } = await supabase.from('plans').update({ status, answered_at: new Date().toISOString() }).eq('id', id)
    setError(failure ? 'Your answer didn’t save. Try again?' : '')
    void load()
  }

  async function cancel(id: string) {
    if (!supabase) return
    const { error: failure } = await supabase.from('plans').delete().eq('id', id)
    setError(failure ? 'Couldn’t cancel that. Try again?' : '')
    void load()
  }

  return (
    <div className="day-page">
      <p className="eyebrow">something to look forward to</p>
      <h1>Plans</h1>

      <form className="day-section" onSubmit={send}>
        <h2>Ask {partnerName}</h2>
        <div className="chip-row">
          <button type="button" className={`chip${kind === 'movie' ? ' chip--on' : ''}`} aria-pressed={kind === 'movie'} onClick={() => setKind('movie')}>🎬 Movie date</button>
          <button type="button" className={`chip${kind === 'call' ? ' chip--on' : ''}`} aria-pressed={kind === 'call'} onClick={() => setKind('call')}>📞 Call</button>
        </div>
        <p>
          <input className="talk-input" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder={kind === 'movie' ? 'Name of the movie' : 'What’s the call about? (optional)'} aria-label="Title" />
        </p>
        <p>
          <input className="talk-input" type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Date and time" />
        </p>
        <p>
          <input className="talk-input" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={kind === 'movie' ? 'Where to watch, snacks… (optional)' : 'A little note (optional)'} aria-label="Note" />
        </p>
        {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}
        <button className="login-submit" type="submit" disabled={busy || !partnerId}>
          <span>{busy ? 'Sending…' : 'Send invite'}</span>
        </button>
      </form>

      {plans.length > 0 && (
        <section className="day-section">
          <h2>Coming up</h2>
          <ul className="feed">
            {plans.map((plan) => {
              const mine = plan.sender_id === userId
              return (
                <li key={plan.id}>
                  <span className="feed__who">{mine ? 'You asked' : `${partnerName} asked`} · {when(plan.starts_at)}</span>
                  <strong>{plan.kind === 'movie' ? `🎬 ${plan.title}` : `📞 ${plan.title ?? 'A call'}`}</strong>
                  {plan.note && <p>“{plan.note}”</p>}
                  <small>
                    {plan.status === 'accepted' ? 'It’s a yes ♡' : plan.status === 'declined' ? 'Can’t make it' : mine ? 'Waiting for an answer' : 'Are you in?'}
                  </small>
                  <div className="chip-row">
                    {!mine && plan.status !== 'accepted' && <button type="button" className="chip chip--on" onClick={() => answer(plan.id, 'accepted')}>Yes ♡</button>}
                    {!mine && plan.status !== 'declined' && <button type="button" className="chip" onClick={() => answer(plan.id, 'declined')}>Can’t make it</button>}
                    {mine && <button type="button" className="chip" onClick={() => cancel(plan.id)}>Cancel plan</button>}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
