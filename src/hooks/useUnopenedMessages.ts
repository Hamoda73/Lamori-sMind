// src/hooks/useUnopenedMessages.ts
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { useLiveRefresh } from './useLiveRefresh'

export function useUnopenedMessages() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [count, setCount] = useState(0)

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const [messages, opens] = await Promise.all([
      supabase.from('talk_messages').select('id').eq('recipient_id', userId).eq('status', 'sent'),
      supabase.from('talk_opens').select('message_id'),
    ])
    const opened = new Set(((opens.data as { message_id: string }[]) ?? []).map((o) => o.message_id))
    setCount(((messages.data as { id: string }[]) ?? []).filter((m) => !opened.has(m.id)).length)
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['talk_messages', 'talk_opens'], load)

  return { count, reload: load }
}