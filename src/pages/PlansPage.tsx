// src/pages/PlansPage.tsx
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'
import { formatWhen } from '../utils/talk'

const kinds = { movie: '🎬 Movie time', call: '📞 Phone call', date: '♡ Date' } as const
const feelings = { loved: 'Loved it', good: 'It was nice', okay: 'It was okay', didnt_happen: 'Didn’t happen' } as const
type Kind = keyof typeof kinds
type Feeling = keyof typeof feelings
type Plan = {
  id: string; sender_id: string; recipient_id: string; kind: Kind; title: string | null
  note: string | null; starts_at: string; status: 'pending' | 'accepted' | 'declined'
}
type Review = { plan_id: string; user_id: string; went: Feeling; note: string | null }
const tabs = { upcoming: 'Coming up', history: 'History', new: 'New plan' } as const

function ReviewBox({ plan, userId, partnerName, reviews, onSaved }: {
  plan: Plan; userId: string; partnerName: string; reviews: Review[]; onSaved: () => void
}) {
  const mine = reviews.find((r) => r.user_id === userId)
  const theirs = reviews.find((r) => r.user_id !== userId)
  const [editing, setEditing] = useState(false)
  const [went, setWent] = useState<Feeling | null>(null)
  const [note, setNote] = useState('')
  const [failed, setFailed] = useState(false)

  async function save() {
    if (!supabase || !went) return
    const { error } = await supabase.from('plan_reviews').upsert(
      { plan_id: plan.id, user_id: userId, went, note: note.trim() || null },
      { onConflict: 'plan_id,user_id' },
    )
    setFailed(Boolean(error))
    if (error) return
    setEditing(false)
    onSaved()
  }

  return (
    <>
      {[mine, theirs].map((r) => r && (
        <div className={`qa${r === mine ? ' qa--mine' : ''}`} key={r.user_id}>
          <p className="qa__who">{r === mine ? 'You' : partnerName}: {feelings[r.went]}</p>
          {r.note && <p>{r.note}</p>}
        </div>
      ))}
      {editing ? (
        <div className="send-box">
          <div className="chip-row">
            {(Object.keys(feelings) as Feeling[]).map((key) => (
              <button key={key} type="button" className={`chip${went === key ? ' chip--on' : ''}`} aria-pressed={went === key} onClick={() => setWent(key)}>
                {feelings[key]}
              </button>
            ))}
          </div>
          <textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} aria-label="How did it go?" placeholder={`How did it go? ${partnerName} can read this.`} />
          <div className="composer__actions">
            <button type="button" className="chip chip--on" disabled={!went} onClick={save}>Save review</button>
            <button type="button" className="chip" onClick={() => setEditing(false)}>Cancel</button>
          </div>
          {failed && <p className="auth-message auth-message--error" role="alert">Couldn’t save. Try again?</p>}
        </div>
      ) : (
        <button type="button" className="chip plan__action" onClick={() => { setWent(mine?.went ?? null); setNote(mine?.note ?? ''); setEditing(true) }}>
          {mine ? 'Edit my review' : 'How did it go?'}
        </button>
      )}
    </>
  )
}

export function PlansPage() {
  const { userId, partnerId, partnerName } = usePartner()
  const [plans, setPlans] = useState<Plan[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [tab, setTab] = useState<keyof typeof tabs>('upcoming')
  const [kind, setKind] = useState<Kind>('movie')
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [when, setWhen] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const [p, r] = await Promise.all([
      supabase.from('plans').select('*').order('starts_at', { ascending: false }),
      supabase.from('plan_reviews').select('*'),
    ])
    if (p.error || r.error) return setError('Couldn’t load your plans. Try refreshing.')
    setPlans(p.data as Plan[])
    setReviews(r.data as Review[])
  }, [userId])

  useEffect(() => { void load() }, [load])
  useLiveRefresh(['plans', 'plan_reviews'], load)

  async function run(action: PromiseLike<{ error: unknown }>) {
    const result = await action
    setError(result.error ? 'That didn’t go through. Try again?' : '')
    void load()
    return !result.error
  }

  async function create() {
    if (!supabase || !userId || !partnerId) return
    if (!when || new Date(when).getTime() <= Date.now()) return setError('Pick a time in the future.')
    const ok = await run(supabase.from('plans').insert({
      sender_id: userId, recipient_id: partnerId, kind,
      title: title.trim() || null, note: note.trim() || null, starts_at: new Date(when).toISOString(),
    }))
    if (!ok) return
    setTitle(''); setNote(''); setWhen(''); setTab('upcoming')
  }

  const isPast = (p: Plan) => new Date(p.starts_at).getTime() <= Date.now()
  const shown = plans.filter((p) => {
    const over = isPast(p) || p.status === 'declined'
    return tab === 'history' ? over : !over
  })
  if (tab === 'upcoming') shown.reverse()

  return (
    <div className="day-page">
      <p className="eyebrow">things to look forward to</p>
      <h1>Plans</h1>
      <div className="chip-row plan-tabs">
        {(Object.keys(tabs) as (keyof typeof tabs)[]).map((key) => (
          <button key={key} type="button" className={`chip${tab === key ? ' chip--on' : ''}`} aria-pressed={tab === key} onClick={() => setTab(key)}>{tabs[key]}</button>
        ))}
      </div>
      {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

      {tab === 'new' ? (
        <section className="day-section">
          <div className="chip-row">
            {(Object.keys(kinds) as Kind[]).map((key) => (
              <button key={key} type="button" className={`chip${kind === key ? ' chip--on' : ''}`} aria-pressed={kind === key} onClick={() => setKind(key)}>{kinds[key]}</button>
            ))}
          </div>
          <div className="send-box">
            <input maxLength={120} placeholder="Title, like the movie name" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title" />
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} aria-label="When" />
            <textarea rows={2} maxLength={200} placeholder="A little note (optional)" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Note" />
            <button type="button" className="login-submit" disabled={!partnerId} onClick={create}>Ask {partnerName}</button>
          </div>
        </section>
      ) : shown.length === 0 ? (
        <p className="day-section__sub">{tab === 'history' ? 'Nothing here yet. Past plans will show up here.' : 'Nothing planned. Tap “New plan” to ask for one.'}</p>
      ) : (
        shown.map((plan) => {
          const mine = plan.sender_id === userId
          const status = plan.status === 'accepted' ? (isPast(plan) ? 'Done' : 'It’s on')
            : plan.status === 'declined' ? 'Not this time'
            : isPast(plan) ? 'No answer' : mine ? `Waiting for ${partnerName}` : 'Waiting for you'
          return (
            <article className="msg" key={plan.id}>
              <p className="msg__meta">{kinds[plan.kind] ?? plan.kind}, {isPast(plan) ? new Date(plan.starts_at).toLocaleDateString() : formatWhen(plan.starts_at)}</p>
              <p className="msg__body"><strong>{plan.title ?? kinds[plan.kind]}</strong></p>
              {plan.note && <p className="msg__body">{plan.note}</p>}
              <span className="msg__meta">{status}</span>
              {!mine && plan.status === 'pending' && !isPast(plan) && (
                <div className="composer__actions">
                  {(['accepted', 'declined'] as const).map((answer) => (
                    <button key={answer} type="button" className="chip" onClick={() => supabase && run(supabase.from('plans').update({ status: answer, answered_at: new Date().toISOString() }).eq('id', plan.id))}>
                      {answer === 'accepted' ? 'Yes please' : 'Not this time'}
                    </button>
                  ))}
                </div>
              )}
              {mine && !isPast(plan) && (
                <button type="button" className="sign-out__button" onClick={() => supabase && run(supabase.from('plans').delete().eq('id', plan.id))}>Cancel plan</button>
              )}
              {plan.status === 'accepted' && isPast(plan) && userId && (
                <ReviewBox plan={plan} userId={userId} partnerName={partnerName} reviews={reviews.filter((r) => r.plan_id === plan.id)} onSaved={load} />
              )}
            </article>
          )
        })
      )}
    </div>
  )
}