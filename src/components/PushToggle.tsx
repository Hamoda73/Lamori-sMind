import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { usePushSubscription } from '../hooks/usePushSubscription'

export function PushToggle({ hideWhenOn = false }: { hideWhenOn?: boolean }) {
  const { permission, busy, error, enable, disable } = usePushSubscription()
  const [on, setOn] = useState<boolean | null>(null)
  const supported = 'serviceWorker' in navigator && 'PushManager' in window

  useEffect(() => {
    if (busy || !supported) return
    void navigator.serviceWorker.ready
      .then((r) => r.pushManager.getSubscription())
      .then((s) => setOn(Boolean(s)))
  }, [busy, supported])

  if (hideWhenOn && (!supported || on !== false)) return null

  return (
    <div className="push-card">
      <Bell size={18} aria-hidden="true" />
      <span className="push-card__text">
        {!supported
          ? 'Add Luma to your Home Screen to get notifications'
          : permission === 'denied'
            ? 'Allow Luma in your phone’s notification settings'
            : error || (on ? 'Notifications are on' : 'Know when something arrives')}
      </span>
      {supported && permission !== 'denied' && (
        <button
          type="button"
          className={on ? 'chip' : 'chip chip--on'}
          disabled={busy || on === null}
          onClick={on ? disable : enable}
        >
          {busy ? 'Wait…' : on ? 'Turn off' : 'Turn on'}
        </button>
      )}
    </div>
  )
}