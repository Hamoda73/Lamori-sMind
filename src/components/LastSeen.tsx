// src/components/LastSeen.tsx
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'

function describe(iso: string | null) {
  if (!iso) return 'Not yet opened the app'
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 2) return 'Active now'
  if (mins < 60) return `Active ${mins}m ago`
  if (mins < 1440) return `Active ${Math.round(mins / 60)}h ago`
  return `Active ${new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
}

export function LastSeen() {
  const { userId, partnerId, partnerName } = usePartner()
  const [mine, setMine] = useState<string | null>(null)
  const [theirs, setTheirs] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('profiles').select('id, last_seen_at')
    const rows = (data as { id: string; last_seen_at: string | null }[]) ?? []
    setMine(rows.find((r) => r.id === userId)?.last_seen_at ?? null)
    setTheirs(rows.find((r) => r.id === partnerId)?.last_seen_at ?? null)
  }, [userId, partnerId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['profiles'], load)

  if (!partnerId) return null

  return (
    <p className="day-section__sub" style={{ margin: '-8px 0 18px' }}>
      You: {describe(mine)} · {partnerName}: {describe(theirs)}
    </p>
  )
}