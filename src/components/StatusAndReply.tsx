// Save as TWO files if you prefer: StatusBar.tsx and ReplyBar.tsx. Kept together here for brevity.
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { replies, statuses, type ReplyKey, type StatusKey } from '../utils/Extras'

type Profile = { id: string; display_name: string | null; status: StatusKey | null }

export function StatusBar() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [people, setPeople] = useState<Profile[]>([])

  const load = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.from('profiles').select('id, display_name, status')
    setPeople((data as Profile[]) ?? [])
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function setStatus(status: StatusKey) {
    if (!supabase || !userId) return
    await supabase.from('profiles').update({ status, status_updated_at: new Date().toISOString() }).eq('id', userId)
    void load()
  }

  const me = people.find((p) => p.id === userId)
  const partner = people.find((p) => p.id !== userId)

  return (
    <section className="status-bar" aria-label="How we’re doing">
      {partner?.status && (
        <p className="status-bar__partner">
          {partner.display_name ?? 'They'}: <strong>{statuses[partner.status]}</strong>
        </p>
      )}
      <div className="chip-row">
        {(Object.keys(statuses) as StatusKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`chip${me?.status === key ? ' chip--on' : ''}`}
            aria-pressed={me?.status === key}
            onClick={() => setStatus(key)}
          >
            {statuses[key]}
          </button>
        ))}
      </div>
    </section>
  )
}

type ReplyRow = { id: string; reply: ReplyKey | null }

export function ReplyBar({ row, mine, onDone }: { row: ReplyRow; mine: boolean; onDone: () => void }) {
  async function reply(key: ReplyKey) {
    if (!supabase) return
    await supabase.from('signals').update({ reply: key, replied_at: new Date().toISOString() }).eq('id', row.id)
    onDone()
  }

  if (row.reply) {
    return <small className="reply-done">{mine ? 'They replied' : 'You replied'}: {replies[row.reply]}</small>
  }
  if (mine) return null

  return (
    <div className="chip-row reply-bar">
      {(Object.keys(replies) as ReplyKey[]).map((key) => (
        <button key={key} type="button" className="chip" onClick={() => reply(key)}>
          {replies[key]}
        </button>
      ))}
    </div>
  )
}

/* In MyDayPage.tsx:
   1) import { StatusBar, ReplyBar } from '../components/StatusAndReply'
   2) put <StatusBar /> right under the <h1>
   3) in the feed <li>, after the hint line add:
        <ReplyBar row={row} mine={mine} onDone={load} />
   4) widen the SignalRow type: add  reply: ReplyKey | null  (import ReplyKey from extras)
*/