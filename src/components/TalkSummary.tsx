// src/components/TalkSummary.tsx
// Put <TalkSummary /> on the home page, under the greeting.
import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'
import { useUnopenedMessages } from '../hooks/useUnopenedMessages'
import { isActive, type NeedRow } from '../utils/talk'
import { ActiveSign } from './ActiveSign'

export function TalkSummary() {
  const { userId, partnerName } = usePartner()
  const { count } = useUnopenedMessages()
  const [rows, setRows] = useState<NeedRow[]>([])

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase
      .from('needs')
      .select('*')
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })
      .limit(5)
    setRows((data as NeedRow[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['needs'], load)

  const signs = rows.filter((row) => isActive(row))

  return (
    <section className="talk-summary" aria-label="Talk">
      {signs.slice(0, 1).map((row) => (
        <ActiveSign key={row.id} row={row} mine={false} partnerName={partnerName} />
      ))}
      {count > 0 && (
        <Link className="talk-summary__waiting" to="/talk/inbox">
          <span aria-hidden="true">✉</span>
          {count === 1 ? '1 message is waiting' : `${count} messages are waiting`} in your later box. No rush.
        </Link>
      )}
      <Link className="home-link-card" to="/talk">
        <span className="home-link-card__number" aria-hidden="true">☁</span>
        <span>
          <strong>Talk, your way</strong>
          <small>Tap, type, draw or record. Nothing needs an answer.</small>
        </span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
    </section>
  )
}