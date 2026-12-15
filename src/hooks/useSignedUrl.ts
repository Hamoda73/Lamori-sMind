// src/hooks/useSignedUrl.ts
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useSignedUrl(path: string | null, enabled: boolean) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled || !path || !supabase) return
    let cancelled = false
    void supabase.storage
      .from('talk-media')
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (!cancelled) setUrl(data?.signedUrl ?? null)
      })
    return () => {
      cancelled = true
    }
  }, [path, enabled])

  return url
}