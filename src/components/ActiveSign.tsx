// src/components/ActiveSign.tsx
import { useEffect, useState } from 'react'
import { formatWhen, kindSymbol, signTitle, type NeedRow } from '../utils/talk'

type Props = {
  row: NeedRow
  mine: boolean
  partnerName: string
  onEnd?: (id: string) => void
}

export function ActiveSign({ row, mine, partnerName, onEnd }: Props) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(id)
  }, [])

  const minsLeft = row.back_at ? Math.round((new Date(row.back_at).getTime() - now) / 60000) : null
  const passed = minsLeft !== null && minsLeft <= 0

  let line: string
  if (row.back_at && !passed) {
    line = `Back ${formatWhen(row.back_at)}${minsLeft !== null && minsLeft <= 90 ? ` · in ${minsLeft} min` : ''}`
  } else if (row.back_at) {
    line = mine
      ? 'Your time is up, but there’s no rush. Come back whenever you’re ready.'
      : `${partnerName} said ${formatWhen(row.back_at)}. A little extra time is okay.`
  } else {
    line = mine ? 'Tap “I’m back” whenever you’re ready.' : `${partnerName} will come back when they’re ready.`
  }

  return (
    <aside className={`sign-card${mine ? ' sign-card--mine' : ''}`} role="status">
      <span className="sign-card__symbol" aria-hidden="true">{kindSymbol(row.kind)}</span>
      <div>
        <strong>{signTitle(row.kind, mine, partnerName)}</strong>
        <p>{line}</p>
        {row.note && <p className="sign-card__note">“{row.note}”</p>}
        {!mine && <small>No reply needed.</small>}
        {mine && onEnd && (
          <button type="button" className="text-link" onClick={() => onEnd(row.id)}>
            I’m back
          </button>
        )}
      </div>
    </aside>
  )
}