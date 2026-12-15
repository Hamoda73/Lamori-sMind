import { useCallback, useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { moods, type MoodKey } from '../utils/moods'

type Entry = { id: string; title: string | null; content: string; mood: string | null; created_at: string }

export function JournalPage() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [entries, setEntries] = useState<Entry[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<MoodKey | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.from('journal_entries').select('*').order('created_at', { ascending: false })
    setEntries((data as Entry[]) ?? [])
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function save() {
    if (!supabase || !userId || !content.trim()) return
    const { error: err } = await supabase
      .from('journal_entries')
      .insert({ user_id: userId, title: title.trim() || null, content: content.trim(), mood })
    setError(Boolean(err))
    if (err) return
    setTitle('')
    setContent('')
    setMood(null)
    void load()
  }

  async function remove(id: string) {
    if (!supabase || !window.confirm('Delete this entry?')) return
    await supabase.from('journal_entries').delete().eq('id', id)
    void load()
  }

  return (
    <div className="day-page">
      <p className="eyebrow">only you can read this</p>
      <h1>Your journal</h1>

      <section className="day-section">
        <div className="send-box">
          <input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title" />
          <textarea rows={6} placeholder="Write it out. Messy is fine." value={content} onChange={(e) => setContent(e.target.value)} aria-label="Entry" />
          <div className="chip-row">
            {(Object.keys(moods) as MoodKey[]).map((key) => (
              <button key={key} type="button" className={`chip${mood === key ? ' chip--on' : ''}`} aria-pressed={mood === key} onClick={() => setMood(mood === key ? null : key)}>
                {moods[key].label}
              </button>
            ))}
          </div>
          <button className="login-submit" type="button" onClick={save}><span>Save entry</span></button>
          {error && <p className="auth-message auth-message--error" role="alert">Couldn’t save. Try again?</p>}
        </div>
      </section>

      {entries.map((entry) => (
        <article className="letter" key={entry.id}>
          <small>{new Date(entry.created_at).toLocaleDateString()}{entry.mood ? ` · ${moods[entry.mood as MoodKey]?.label ?? entry.mood}` : ''}</small>
          {entry.title && <h3>{entry.title}</h3>}
          <p>{entry.content}</p>
          <button type="button" className="sign-out__button" onClick={() => remove(entry.id)} aria-label="Delete entry">
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
        </article>
      ))}
    </div>
  )
}