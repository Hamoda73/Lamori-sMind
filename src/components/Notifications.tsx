import { useEffect } from 'react'
import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useNotifications } from '../hooks/useNotifications'
import { usePartner } from '../hooks/usePartner'
import { ReplyBox } from './ReplyBox'

// the first part of a notification id tells us what it is about
const replyTypes: Record<string, string> = {
  s: 'signal',
  r: 'signal',
  l: 'letter',
  n: 'need',
  e: 'need',
  m: 'message',
  h: 'manual',
  d: 'date',
  q: 'question',
}

function when(iso: string) {
  const d = new Date(iso)
  const mins = Math.round((Date.now() - d.getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function NotificationBell() {
  const { unread } = useNotifications()
  return (
    <Link
      className="bell"
      to="/notifications"
      aria-label={unread > 0 ? `Notifications, ${unread} new` : 'Notifications'}
    >
      <Bell size={18} strokeWidth={1.7} aria-hidden="true" />
      {unread > 0 && <span className="bell__dot" aria-hidden="true" />}
    </Link>
  )
}

export function NotificationsPage() {
  const { items, lastSeen, markSeen, partnerName } = useNotifications()
  const { userId, partnerId } = usePartner()

  // mark everything seen when you leave the page, so the "new" markers stay during the visit
  useEffect(() => () => markSeen(), [markSeen])

  return (
    <div className="day-page">
      <p className="eyebrow">what’s happened</p>
      <h1>Activity</h1>
      <p className="day-section__sub">
        Things {partnerName} did that are shared with you. Anything private stays private, and
        whether messages were opened is never shown.
      </p>
      <section className="day-section">
        {items.length === 0 ? (
          <p className="day-section__sub">Nothing new. Quiet is fine too.</p>
        ) : (
          <ul className="feed">
            {items.map((item) => {
              const isNew = new Date(item.at).getTime() > lastSeen
              const [prefix, ...rest] = item.id.split('-')
              const type = replyTypes[prefix]
              return (
                <li key={item.id} className={isNew ? 'feed__item--new' : undefined}>
                  <Link className="feed__link" to={item.to}>
                    <span className="feed__who">
                      {when(item.at)}
                      {isNew ? ' · new' : ''}
                    </span>
                    <strong>{item.text}</strong>
                    {item.sub && <small>{item.sub}</small>}
                  </Link>
                  {type && userId && partnerId && (
                    <ReplyBox
                      userId={userId}
                      partnerId={partnerId}
                      partnerName={partnerName}
                      target={{ type, id: rest.join('-'), preview: item.text }}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}