import { Flower2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SignOutButton } from '../components/SignOutButton'
import { moreSections } from '../utils/moreSections'
import { usePushSubscription } from '../hooks/usePushSubscription'

export function MorePage() {
  const { permission, busy, error, enable, disable } = usePushSubscription()

  return (
    <section className="more-page">
      <div className="more-page__intro">
        <span className="quiet-page__icon" aria-hidden="true">
          <Flower2 size={23} strokeWidth={1.5} />
        </span>
        <p className="eyebrow">A WORK IN PROGRESS</p>
        <h1>More, in time.</h1>
        <p>Luma is growing gently. We’ll make room for more when it’s ready.</p>
      </div>

      <div className="day-section">
        <h2>Notifications</h2>
        <p className="day-section__sub">
          Get a notification on this device when something new arrives.
        </p>
        {permission === 'unsupported' && (
          <p className="auth-message auth-message--error">Not supported on this device.</p>
        )}
        {permission === 'granted' ? (
          <button type="button" className="chip" disabled={busy} onClick={disable}>
            Turn off notifications
          </button>
        ) : (
          <button type="button" className="chip chip--on" disabled={busy || permission === 'unsupported'} onClick={enable}>
            {busy ? 'Turning on…' : 'Turn on notifications'}
          </button>
        )}
        {permission === 'denied' && (
          <p className="auth-message auth-message--error">
            Notifications are blocked. Allow them in your phone’s Settings → Notifications → Luma.
          </p>
        )}
        {error && <p className="auth-message auth-message--error">{error}</p>}
      </div>

      <nav className="more-sections" aria-label="More from Luma">
        {moreSections.map((section) => (
          <Link className="more-section-link" to={`/more/${section.slug}`} key={section.slug}>
            <span>
              <strong>{section.title}</strong>
              <small>{section.description}</small>
            </span>
            <span className="more-section-link__status">Coming later</span>
          </Link>
        ))}
      </nav>
      <div className="more-page__signout">
        <p>That’s all for now?</p>
        <SignOutButton />
      </div>
    </section>
  )
}