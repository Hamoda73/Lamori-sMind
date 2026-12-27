// src/components/LastSeen.tsx
import { useCallback, useEffect, useState } from 'react'
import { Circle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'

type Row = { id: string; last_seen_at: string | null }

function describe(iso: string | null): { label: string; live: boolean } {
  if (!iso) return { label: 'Hasn’t opened the app yet', live: false }
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 2) return { label: 'Active now', live: true }
  if (mins < 60) return { label: `Active ${mins}m ago`, live: false }
  if (mins < 1440) return { label: `Active ${Math.round(mins / 60)}h ago`, live: false }
  return {
    label: `Active ${new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
    live: false,
  }
}

export function LastSeen() {
  const { userId, partnerId, partnerName } = usePartner()
  const [mine, setMine] = useState<string | null>(null)
  const [theirs, setTheirs] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('profiles').select('id, last_seen_at')
    const rows = (data as Row[]) ?? []
    setMine(rows.find((r) => r.id === userId)?.last_seen_at ?? null)
    setTheirs(rows.find((r) => r.id === partnerId)?.last_seen_at ?? null)
  }, [userId, partnerId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['profiles'], load)

  if (!partnerId) return null

  const you = describe(mine)
  const them = describe(theirs)

  return (
    <div className="presence">
      <span className="presence__pill">
        <Circle className={`presence__dot${you.live ? ' presence__dot--live' : ''}`} size={8} aria-hidden="true" />
        You · {you.label}
      </span>
      <span className="presence__pill">
        <Circle className={`presence__dot${them.live ? ' presence__dot--live' : ''}`} size={8} aria-hidden="true" />
        {partnerName} · {them.label}
      </span>
    </div>
  )
}