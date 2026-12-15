// src/pages/TalkPage.tsx
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUnopenedMessages } from '../hooks/useUnopenedMessages'

const tools = [
  { to: '/talk/needs', symbol: '☁', title: 'What I need', text: 'Tap, and they’ll know. No words required.' },
  { to: '/talk/inbox', symbol: '✉', title: 'Later box', text: 'Messages, voice notes and doodles that wait until you’re ready.' },
  { to: '/talk/manual', symbol: '✦', title: 'How to be with me', text: 'What helps, what doesn’t. You choose what’s shared.' },
  { to: '/talk/repair', symbol: '♡', title: 'Make it right', text: 'Gentle ways to say sorry, or to ask for time.' },
  { to: '/talk/question', symbol: '?', title: 'Question of the day', text: 'Answer privately. Revealed once you’ve answered.' },
  { to: '/talk/weekly', symbol: '☾', title: 'Weekly check-in', text: 'Four small prompts. Share only what you want.' },
  { to: '/talk/dates', symbol: '◌', title: 'Date jar', text: 'Drop ideas in. Pick one when it feels right.' },
]

export function TalkPage() {
  const { count } = useUnopenedMessages()

  return (
    <div className="day-page">
      <p className="eyebrow">say it your way</p>
      <h1>Talk</h1>
      <p className="talk-sub">
        Nothing here needs an answer. Use whichever way feels easiest today, and skip the rest.
      </p>

      <nav className="talk-hub" aria-label="Ways to talk">
        {tools.map((tool) => (
          <Link className="home-link-card" to={tool.to} key={tool.to}>
            <span className="home-link-card__number" aria-hidden="true">{tool.symbol}</span>
            <span>
              <strong>
                {tool.title}
                {tool.to === '/talk/inbox' && count > 0 && <span className="talk-badge">{count}</span>}
              </strong>
              <small>{tool.text}</small>
            </span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        ))}
      </nav>

      <p className="talk-sub">
        <Link className="text-link" to="/more">More</Link>
      </p>
    </div>
  )
}