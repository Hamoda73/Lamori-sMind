// src/hooks/useLiveRefresh.ts
// Calls `refresh` when any of the tables change, when the tab regains focus,
// and once a minute (so scheduled messages and ended signs show up on time).
import { useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useLiveRefresh(tables: string[], refresh: () => void) {
  const key = tables.join(',')

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let channel = client.channel(`live-${key}-${Math.random().toString(36).slice(2)}`)
    for (const table of key.split(',')) {
      channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => refresh())
    }
    channel.subscribe()

    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    const poll = window.setInterval(onVisible, 60000)

    return () => {
      void client.removeChannel(channel)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
      window.clearInterval(poll)
    }
  }, [key, refresh])
}