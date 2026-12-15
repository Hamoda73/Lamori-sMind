import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useDisplayName() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase || !userId) return
    void supabase
      .from('profiles')
      .select('display_name')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => setName(data?.display_name ?? null))
  }, [userId])

  return name
}