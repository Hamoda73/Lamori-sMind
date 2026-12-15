import { Flower2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SignOutButton } from '../components/SignOutButton'
import { moreSections } from '../utils/moreSections'

export function MorePage() {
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
