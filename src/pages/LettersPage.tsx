import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { ReplyBox } from '../components/ReplyBox'

type LetterCategory = 'miss_me' | 'sad' | 'cant_sleep' | 'mad' | 'happy' | 'anytime'
const categoryKeys: LetterCategory[] = ['miss_me', 'sad', 'cant_sleep', 'mad', 'happy', 'anytime']

// `name` is the person who WROTE the letter
const categoryLabels = (name: string): Record<LetterCategory, string> => ({
  miss_me: `Open when you miss ${name}`,
  sad: 'Open when you’re sad',
  cant_sleep: 'Open when you can’t sleep',
  mad: `Open when you’re mad at ${name}`,
  happy: 'Open when you’re happy',
  anytime: 'Open anytime',
})

type Letter = {
  id: string
  title: string
  message: string
  category: LetterCategory | null
  created_at: string
  sender_id: string | null
  recipient_id: string
}
type Profile = { id: string; display_name: string | null; partner_id: string | null }

export function LettersPage() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [letters, setLetters] = useState<Letter[]>([])
  const [partnerId, setPartnerId] = useState<string | null>(null)
  const [names, setNames] = useState({ me: 'me', partner: 'them' })
  const [open, setOpen] = useState<LetterCategory | null>(null)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState<LetterCategory>('anytime')
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const [mine, profiles] = await Promise.all([
      supabase.from('love_letters').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, display_name, partner_id'),
    ])
    const rows = (profiles.data as Profile[]) ?? []
    const me = rows.find((p) => p.id === userId)
    const partner = rows.find((p) => p.id === me?.partner_id)
    setLetters((mine.data as Letter[]) ?? [])
    setPartnerId(me?.partner_id ?? null)
    setNames({ me: me?.display_name ?? 'me', partner: partner?.display_name ?? 'them' })
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  async function write() {
    if (!supabase || !partnerId || !title.trim() || !message.trim()) return
    const { error } = await supabase
      .from('love_letters')
      .insert({ recipient_id: partnerId, title: title.trim(), message: message.trim(), category })
    if (error) return setStatus('error')
    setStatus('sent')
    setTitle('')
    setMessage('')
    void load()
  }

  const readLabels = categoryLabels(names.partner) // letters written BY my partner
  const writeLabels = categoryLabels(names.me) // letters written BY me
  const received = open
    ? letters.filter((l) => l.recipient_id === userId && (l.category ?? 'anytime') === open)
    : []
  const written = letters.filter((l) => l.sender_id === userId)

  return (
    <div className="day-page">
      <p className="eyebrow">for you</p>
      <h1>Letters</h1>

      <section className="day-section">
        <h2>Open when…</h2>
        <div className="chip-row">
          {categoryKeys.map((key) => (
            <button
              key={key}
              type="button"
              className={`chip${open === key ? ' chip--on' : ''}`}
              aria-pressed={open === key}
              onClick={() => setOpen(open === key ? null : key)}
            >
              {readLabels[key]}
            </button>
          ))}
        </div>
        {open && received.length === 0 && <p className="day-section__sub letter-empty">Nothing here yet.</p>}
        {received.map((letter) => (
          <article className="letter" key={letter.id}>
            <h3>{letter.title}</h3>
            <p>{letter.message}</p>
            {userId && partnerId && (
              <ReplyBox
                userId={userId}
                partnerId={partnerId}
                partnerName={names.partner}
                target={{ type: 'letter', id: letter.id, preview: letter.title }}
              />
            )}
          </article>
        ))}
      </section>

      {written.length > 0 && (
        <section className="day-section">
          <h2>Letters you wrote</h2>
          {written.map((letter) => (
            <article className="letter" key={letter.id}>
              <small>{writeLabels[letter.category ?? 'anytime']}</small>
              <h3>{letter.title}</h3>
              <p>{letter.message}</p>
            </article>
          ))}
        </section>
      )}

      <section className="day-section">
        <details>
          <summary>Write one for {names.partner}</summary>
          <div className="send-box">
            <label htmlFor="l-cat">When should it be opened?</label>
            <select id="l-cat" value={category} onChange={(e) => setCategory(e.target.value as LetterCategory)}>
              {categoryKeys.map((key) => (
                <option key={key} value={key}>{writeLabels[key]}</option>
              ))}
            </select>
            <label htmlFor="l-title">Title</label>
            <input id="l-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <label htmlFor="l-msg">Your words</label>
            <textarea id="l-msg" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} />
            <button className="login-submit" type="button" onClick={write} disabled={!partnerId}>
              <span>Send letter</span>
            </button>
            {status === 'sent' && <p className="auth-message auth-message--success" role="status">Delivered.</p>}
            {status === 'error' && <p className="auth-message auth-message--error" role="alert">Couldn’t send. Try again?</p>}
          </div>
        </details>
      </section>
    </div>
  )
}