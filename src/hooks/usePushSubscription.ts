// src/hooks/usePushSubscription.ts
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)))
}

export function usePushSubscription() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refreshPermission = useCallback(() => {
    if (typeof Notification !== 'undefined') setPermission(Notification.permission)
  }, [])

  useEffect(() => {
    refreshPermission()
  }, [refreshPermission])

  async function enable() {
    if (!supabase || !userId || !VAPID_PUBLIC_KEY) {
      setError('Push isn’t set up yet.')
      return
    }
    if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) {
      setPermission('unsupported')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result !== 'granted') return

      const registration = await navigator.serviceWorker.ready
      let sub = await registration.pushManager.getSubscription()
      if (!sub) {
        sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        })
      }
      const json = sub.toJSON()
      const { error: dbError } = await supabase.from('push_subscriptions').upsert(
        {
          user_id: userId,
          endpoint: json.endpoint!,
          p256dh: json.keys!.p256dh,
          auth: json.keys!.auth,
        },
        { onConflict: 'endpoint' },
      )
      if (dbError) setError('Couldn’t save your subscription. Try again?')
    } catch {
      setError('Couldn’t turn on notifications. Try again?')
    } finally {
      setBusy(false)
    }
  }

  async function disable() {
    if (!supabase) return
    setBusy(true)
    try {
      const registration = await navigator.serviceWorker.ready
      const sub = await registration.pushManager.getSubscription()
      if (sub) {
        await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
        await sub.unsubscribe()
      }
      refreshPermission()
    } finally {
      setBusy(false)
    }
  }

  return { permission, busy, error, enable, disable }
}