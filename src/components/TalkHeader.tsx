// src/components/TalkHeader.tsx
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

type Props = { eyebrow: string; title: string; sub?: string }

export function TalkHeader({ eyebrow, title, sub }: Props) {
  return (
    <>
      <Link className="talk-back" to="/talk">
        <ArrowLeft size={16} aria-hidden="true" /> Talk
      </Link>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {sub && <p className="talk-sub">{sub}</p>}
    </>
  )
}