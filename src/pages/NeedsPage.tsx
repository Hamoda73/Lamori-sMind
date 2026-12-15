// src/pages/NeedsPage.tsx
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'
import { ActiveSign } from '../components/ActiveSign'
import { NeedPicker } from '../components/NeedPicker'
import { TalkHeader } from '../components/TalkHeader'
import { describeKind, formatWhen, isActive, needs, timeAgo, type NeedRow } from '../utils/talk'

export function NeedsPage() {
  const { userId, partnerId, partnerName } = usePartner()
  const [rows, setRows] = useState<NeedRow[]>([])

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('needs').select('*').order('created_at', { ascending: false }).limit(20)
    setRows((data as NeedRow[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['needs'], load)

  async function endSign(id: string) {
    if (!supabase) return
    await supabase.from('needs').update({ ended_at: new Date().toISOString() }).eq('id', id)
    void load()
  }

  const active = rows.filter((row) => isActive(row))

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="no words needed"
        title="What I need"
        sub="One tap. You never have to explain, and no reply is expected."
      />

      {active.map((row) => (
        <ActiveSign
          key={row.id}
          row={row}
          mine={row.sender_id === userId}
          partnerName={partnerName}
          onEnd={row.sender_id === userId ? endSign : undefined}
        />
      ))}

      <section className="day-section" aria-labelledby="needs-title">
        <h2 id="needs-title">Right now, I need…</h2>
        <NeedPicker options={needs} userId={userId} partnerId={partnerId} partnerName={partnerName} onSent={load} />
      </section>

      {rows.length > 0 && (
        <section className="day-section" aria-labelledby="needs-recent">
          <h2 id="needs-recent">Recently</h2>
          <ul className="feed">
            {rows.slice(0, 8).map((row) => (
              <li key={row.id}>
                <span className="feed__who">
                  {row.sender_id === userId ? 'You sent' : `${partnerName} sent`} · {timeAgo(row.created_at)}
                </span>
                <strong>{describeKind(row.kind)}</strong>
                {row.back_at && <small>Back {formatWhen(row.back_at)}</small>}
                {row.note && <p>“{row.note}”</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}