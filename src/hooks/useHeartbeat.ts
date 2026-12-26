// src/hooks/useHeartbeat.ts
// Updates my own last_seen_at while the app is open and in the foreground.
import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const INTERVAL_MS = 60_000

export function useHeartbeat() {
  const { session } = useAuth()
  const userId = session?.user.id

  useEffect(() => {
    if (!supabase || !userId) return
    const client = supabase

    const beat = () => {
      if (document.visibilityState !== 'visible') return
      void client.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', userId)
    }

    beat() // on open
    const id = window.setInterval(beat, INTERVAL_MS)
    document.addEventListener('visibilitychange', beat)
    window.addEventListener('focus', beat)

    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', beat)
      window.removeEventListener('focus', beat)
    }
  }, [userId])
}