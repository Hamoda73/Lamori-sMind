import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { moreSections } from '../utils/moreSections'

export function MoreSectionPage() {
  const { section: sectionSlug } = useParams()
  const section = moreSections.find((item) => item.slug === sectionSlug)

  if (!section) {
    return <Navigate to="/more" replace />
  }

  return (
    <section className="quiet-page more-section-page">
      <Link className="text-link more-section-page__back" to="/more">
        <ArrowLeft size={17} aria-hidden="true" />
        Back to More
      </Link>
      <p className="eyebrow">COMING LATER</p>
      <h1>{section.title}</h1>
      <p>{section.description} This little space is still taking shape.</p>
    </section>
  )
}
