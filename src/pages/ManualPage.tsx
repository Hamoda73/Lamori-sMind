// src/pages/ManualPage.tsx
import { useCallback, useEffect, useState } from 'react'
import { Eye, Lock, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { TalkHeader } from '../components/TalkHeader'
import { manualSuggestions } from '../utils/talk'

type Kind = 'helps' | 'avoid'
type Item = { id: string; user_id: string; kind: Kind; text: string; shared: boolean }

const titles: Record<Kind, string> = { helps: 'What helps me', avoid: 'What doesn’t help' }

export function ManualPage() {
  const { userId, partnerName } = usePartner()
  const [items, setItems] = useState<Item[]>([])
  const [drafts, setDrafts] = useState<Record<Kind, string>>({ helps: '', avoid: '' })

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('manual_items').select('*').order('created_at')
    setItems((data as Item[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  async function add(kind: Kind, text: string) {
    if (!supabase || !userId || !text.trim()) return
    await supabase.from('manual_items').insert({ user_id: userId, kind, text: text.trim(), shared: false })
    setDrafts((prev) => ({ ...prev, [kind]: '' }))
    void load()
  }

  async function toggle(item: Item) {
    if (!supabase) return
    await supabase.from('manual_items').update({ shared: !item.shared }).eq('id', item.id)
    void load()
  }

  async function remove(id: string) {
    if (!supabase) return
    await supabase.from('manual_items').delete().eq('id', id)
    void load()
  }

  const mine = items.filter((i) => i.user_id === userId)
  const theirs = items.filter((i) => i.user_id !== userId)

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="a little guide to me"
        title="How to be with me"
        sub="Nothing is shared until you choose. Tap the lock on any line to share it, and tap again to take it back."
      />

      {(['helps', 'avoid'] as Kind[]).map((kind) => {
        const list = mine.filter((i) => i.kind === kind)
        const suggestions = manualSuggestions[kind].filter((s) => !list.some((i) => i.text === s))
        return (
          <section className="day-section" key={kind} aria-labelledby={`manual-${kind}`}>
            <h2 id={`manual-${kind}`}>{titles[kind]}</h2>
            {list.length > 0 && (
              <ul className="manual-list">
                {list.map((item) => (
                  <li key={item.id}>
                    <span>{item.text}</span>
                    <button
                      type="button"
                      className={`talk-toggle${item.shared ? ' is-on' : ''}`}
                      aria-pressed={item.shared}
                      aria-label={item.shared ? `Shared with ${partnerName}. Tap to make private` : 'Only you can see this. Tap to share'}
                      onClick={() => toggle(item)}
                    >
                      {item.shared ? <Eye size={15} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
                      {item.shared ? `${partnerName} can see` : 'only me'}
                    </button>
                    <button type="button" className="sign-out__button" aria-label="Delete" onClick={() => remove(item.id)}>
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="chip-row">
              {suggestions.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => add(kind, s)}>
                  + {s}
                </button>
              ))}
            </div>
            <div className="talk-inline">
              <input
                className="talk-input"
                placeholder="Add your own…"
                maxLength={200}
                value={drafts[kind]}
                onChange={(event) => setDrafts((prev) => ({ ...prev, [kind]: event.target.value }))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void add(kind, drafts[kind])
                }}
                aria-label={`Add to “${titles[kind]}”`}
              />
              <button type="button" className="chip chip--on" onClick={() => add(kind, drafts[kind])}>Add</button>
            </div>
          </section>
        )
      })}

      <section className="day-section" aria-labelledby="manual-theirs">
        <h2 id="manual-theirs">How to be with {partnerName}</h2>
        {theirs.length === 0 ? (
          <p className="day-section__sub">{partnerName} hasn’t shared anything here yet. That’s okay.</p>
        ) : (
          (['helps', 'avoid'] as Kind[]).map((kind) => {
            const list = theirs.filter((i) => i.kind === kind)
            if (list.length === 0) return null
            return (
              <div key={kind}>
                <p className="talk-label">{kind === 'helps' ? 'What helps' : 'What doesn’t help'}</p>
                <ul className="manual-list manual-list--theirs">
                  {list.map((item) => (
                    <li key={item.id}><span>{item.text}</span></li>
                  ))}
                </ul>
              </div>
            )
          })
        )}
      </section>
    </div>
  )
}