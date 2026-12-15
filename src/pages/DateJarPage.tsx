// src/pages/DateJarPage.tsx
import { useCallback, useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'
import { TalkHeader } from '../components/TalkHeader'
import { dateSizes, dateSuggestions, type DateSize } from '../utils/talk'

type Idea = {
  id: string
  user_id: string
  text: string
  size: DateSize
  picked_at: string | null
  done_at: string | null
}

export function DateJarPage() {
  const { userId, partnerName } = usePartner()
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [text, setText] = useState('')
  const [size, setSize] = useState<DateSize>('small')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('date_ideas').select('*').order('created_at', { ascending: false })
    setIdeas((data as Idea[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['date_ideas'], load)

  async function add(value: string) {
    if (!supabase || !userId || !value.trim()) return
    await supabase.from('date_ideas').insert({ user_id: userId, text: value.trim(), size })
    setText('')
    void load()
  }

  async function patch(id: string, values: Partial<Pick<Idea, 'picked_at' | 'done_at'>>) {
    if (!supabase) return
    await supabase.from('date_ideas').update(values).eq('id', id)
    void load()
  }

  async function remove(id: string) {
    if (!supabase) return
    await supabase.from('date_ideas').delete().eq('id', id)
    void load()
  }

  const current = ideas.find((i) => i.picked_at && !i.done_at)
  const pool = ideas.filter((i) => !i.picked_at && !i.done_at)
  const done = ideas.filter((i) => i.done_at)

  function pickOne() {
    if (pool.length === 0) return
    const choice = pool[Math.floor(Math.random() * pool.length)]
    void patch(choice.id, { picked_at: new Date().toISOString() })
  }

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="no pressure, just ideas"
        title="Date jar"
        sub={`Drop in anything you’d like to do together. When it feels right, pick one. ${partnerName} can add ideas too.`}
      />

      {current && (
        <aside className="jar-pick" role="status">
          <p className="talk-label">Our pick</p>
          <strong>{current.text}</strong>
          <small>{dateSizes[current.size]}</small>
          <div className="composer__actions">
            <button type="button" className="text-link" onClick={() => patch(current.id, { done_at: new Date().toISOString() })}>
              We did it ♡
            </button>
            <button type="button" className="sign-out__button" onClick={() => patch(current.id, { picked_at: null })}>
              Put it back
            </button>
          </div>
        </aside>
      )}

      {!current && (
        <section className="day-section">
          <button className="login-submit" type="button" onClick={pickOne} disabled={pool.length === 0}>
            <span>{pool.length === 0 ? 'The jar is empty. Add an idea below' : 'Pick one for us'}</span>
          </button>
        </section>
      )}

      <section className="day-section" aria-labelledby="jar-add">
        <h2 id="jar-add">Add an idea</h2>
        <div className="chip-row">
          {(Object.keys(dateSizes) as DateSize[]).map((key) => (
            <button key={key} type="button" className={`chip${size === key ? ' chip--on' : ''}`} aria-pressed={size === key} onClick={() => setSize(key)}>
              {dateSizes[key]}
            </button>
          ))}
        </div>
        <div className="talk-inline">
          <input
            className="talk-input"
            placeholder="A little something we could do…"
            maxLength={200}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') void add(text)
            }}
            aria-label="New date idea"
          />
          <button type="button" className="chip chip--on" onClick={() => add(text)}>Add</button>
        </div>
        <div className="chip-row">
          {dateSuggestions
            .filter((s) => !ideas.some((i) => i.text === s))
            .slice(0, 5)
            .map((s) => (
              <button key={s} type="button" className="chip" onClick={() => add(s)}>+ {s}</button>
            ))}
        </div>
      </section>

      {pool.length > 0 && (
        <section className="day-section" aria-labelledby="jar-list">
          <h2 id="jar-list">In the jar ({pool.length})</h2>
          <ul className="manual-list">
            {pool.map((idea) => (
              <li key={idea.id}>
                <span>
                  {idea.text} <small>· {dateSizes[idea.size]}{idea.user_id !== userId ? ` · from ${partnerName}` : ''}</small>
                </span>
                {idea.user_id === userId && (
                  <button type="button" className="sign-out__button" aria-label="Delete idea" onClick={() => remove(idea.id)}>
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {done.length > 0 && (
        <section className="day-section">
          <details>
            <summary>Done together ♡ ({done.length})</summary>
            <ul className="manual-list manual-list--theirs">
              {done.map((idea) => (
                <li key={idea.id}><span>{idea.text}</span></li>
              ))}
            </ul>
          </details>
        </section>
      )}
    </div>
  )
}