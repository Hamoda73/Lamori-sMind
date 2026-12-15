import { useEffect, useState } from 'react'

const messages = [
  'Nothing is being asked of you for the next minute.',
  'You’re doing better than you think.',
  'Whatever you’re carrying can sit down for a second.',
  'Slow is allowed.',
  'You’re safe here. Nobody needs a reply.',
  'Your feelings make sense, even the messy ones.',
  'Unclench your jaw. Drop your shoulders.',
  'You’re allowed to take up space.',
  'Proud of you for taking a pause.',
  'The moon doesn’t rush either.',
  'This feeling will pass, and you don’t have to hurry it.',
  'You are loved, even when you’re quiet.',
  'Even tiny breaks count.',
  'Look at you, taking care of you.',
]

// 4 in, 7 hold, 8 out = 19 seconds per cycle
export function BreathePage() {
  const [on, setOn] = useState(false)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!on) return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [on])

  const t = seconds % 19
  const phase = t < 4 ? 'Breathe in' : t < 11 ? 'Hold' : 'Breathe out'
  const message = messages[Math.floor(seconds / 19) % messages.length]

  return (
    <div className="breathe">
      <p className="eyebrow">just for a minute</p>
      <h1>Slow down</h1>
      <div className={`breathe__orb${on ? ' breathe__orb--on' : ''}`} aria-hidden="true" />
      <p className="breathe__phase" aria-live="polite">
        {on ? phase : 'Tap start when you’re ready.'}
      </p>
      <p className="breathe__note">{on ? message : ''}</p>
      <button
        className="text-link"
        type="button"
        onClick={() => {
          setOn(!on)
          setSeconds(0)
        }}
      >
        {on ? 'Stop' : 'Start'}
      </button>
    </div>
  )
}