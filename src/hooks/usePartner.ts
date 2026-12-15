// src/hooks/usePartner.ts
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export type Person = { id: string; display_name: string | null; partner_id: string | null }

export function usePartner() {
  const { session } = useAuth()
  const userId = session?.user.id ?? null
  const [me, setMe] = useState<Person | null>(null)
  const [partner, setPartner] = useState<Person | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!supabase || !userId) return
    let cancelled = false
    void supabase
      .from('profiles')
      .select('id, display_name, partner_id')
      .then(({ data }) => {
        if (cancelled) return
        const rows = (data as Person[]) ?? []
        const mine = rows.find((p) => p.id === userId) ?? null
        setMe(mine)
        setPartner(rows.find((p) => p.id === mine?.partner_id) ?? null)
        setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  return {
    userId,
    me,
    partner,
    ready,
    partnerId: me?.partner_id ?? null,
    myName: me?.display_name ?? 'me',
    partnerName: partner?.display_name ?? 'them',
  }
}