// src/utils/talk.ts
export type Option = {
  symbol: string
  label: string
  hint: string // what the other person sees
  time?: 'required' | 'optional'
  timeLabel?: string
}

export const needs: Record<string, Option> = {
  space: { symbol: '☁', label: 'I need some space', hint: 'Needs a little time alone. It’s not about you.', time: 'required', timeLabel: 'I’ll be back around…' },
  flooded: { symbol: '≈', label: 'I’m overwhelmed', hint: 'Too much at once. Taking a pause and will come back when ready.', time: 'required', timeLabel: 'I’ll check back in…' },
  hug: { symbol: '♡', label: 'I need a hug', hint: 'A hug would really help right now.' },
  near: { symbol: '◌', label: 'Just be near me', hint: 'No talking needed. Company is enough.' },
  distraction: { symbol: '✦', label: 'Distract me', hint: 'Something light and silly, please. Anything but the heavy stuff.' },
  later: { symbol: '☾', label: 'Let’s talk later', hint: 'Does want to talk, just not right now.', time: 'optional', timeLabel: 'Maybe around…' },
  okay: { symbol: '☀', label: 'I’m okay', hint: 'Nothing’s wrong. Just letting you know.' },
}

export const repairs: Record<string, Option> = {
  repair_sorry: { symbol: '♡', label: 'I’m sorry', hint: 'Sorry, and meant. No need to answer right away.' },
  repair_fix: { symbol: '✦', label: 'I want to fix this', hint: 'Wants us to be okay again, whenever you’re ready.' },
  repair_time: { symbol: '☁', label: 'I need time first', hint: 'Wants to sort this out, but needs a little time first.', time: 'optional', timeLabel: 'Maybe by…' },
  repair_later: { symbol: '☾', label: 'Can we try again later?', hint: 'Let’s pause, then try again, softer.', time: 'optional', timeLabel: 'How about…' },
}

const allKinds: Record<string, Option> = { ...needs, ...repairs }

export type NeedRow = {
  id: string
  sender_id: string
  recipient_id: string
  kind: string
  note: string | null
  back_at: string | null
  ended_at: string | null
  created_at: string
}

export const describeKind = (kind: string) => allKinds[kind]?.label ?? kind
export const kindSymbol = (kind: string) => allKinds[kind]?.symbol ?? '✦'
export const kindHint = (kind: string) => allKinds[kind]?.hint ?? ''

// kinds that stay "up" as a sign until the sender says they're back
const SIGN_KINDS = ['space', 'flooded', 'repair_time']

export function isActive(row: NeedRow, now = Date.now()) {
  if (row.ended_at) return false
  if (now - new Date(row.created_at).getTime() > 24 * 3600 * 1000) return false
  return SIGN_KINDS.includes(row.kind)
}

export function signTitle(kind: string, mine: boolean, name: string): string {
  switch (kind) {
    case 'space':
      return mine ? 'Your space sign is up' : `${name} needs some space`
    case 'flooded':
      return mine ? 'You’re taking a pause' : `${name} is feeling overwhelmed and taking a pause`
    case 'repair_time':
      return mine ? 'You asked for a little time' : `${name} wants to sort things out, and needs a little time first`
    default:
      return mine ? `You sent: ${describeKind(kind)}` : `${name}: ${describeKind(kind)}`
  }
}

// ---------- time helpers ----------

export type Preset = { id: string; label: string; at: Date }

export function backPresets(now = new Date()): Preset[] {
  const plus = (min: number) => new Date(now.getTime() + min * 60000)
  const atHour = (hour: number, days = 0) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    d.setHours(hour, 0, 0, 0)
    return d
  }
  const list: Preset[] = [
    { id: '20m', label: 'in 20 min', at: plus(20) },
    { id: '1h', label: 'in an hour', at: plus(60) },
  ]
  const tonight = atHour(20)
  if (tonight.getTime() - now.getTime() > 90 * 60000) list.push({ id: 'tonight', label: 'tonight', at: tonight })
  list.push({ id: 'tomorrow', label: 'tomorrow morning', at: atHour(9, 1) })
  return list
}

export function formatWhen(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (d.toDateString() === now.toDateString()) return `around ${time}`
  if (d.toDateString() === tomorrow.toDateString()) return `tomorrow around ${time}`
  return `${d.toLocaleDateString(undefined, { weekday: 'short' })} around ${time}`
}

export function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export const dayKey = () => new Date().toLocaleDateString('en-CA')

export function weekKey() {
  const d = new Date()
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)) // back to Monday
  return d.toLocaleDateString('en-CA')
}

const localDayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)

// ---------- later box ----------

export type TalkMessage = {
  id: string
  sender_id: string
  recipient_id: string
  kind: 'text' | 'voice' | 'doodle' | 'photo'
  body: string | null
  media_path: string | null
  no_reply_needed: boolean
  status: 'draft' | 'sent'
  deliver_at: string | null
  created_at: string
    reply_to_type?: string | null
  reply_preview?: string | null
}

export type Starter = { id: string; text: string; endings: string[] }

export const starters: Starter[] = [
  { id: 'mind', text: 'Something on my mind is…', endings: ['something small, nothing scary', 'something I’m not sure how to say yet', 'something I’d like to talk about when I’m ready', 'a thing that happened today'] },
  { id: 'help', text: 'It would help me if…', endings: ['you gave me a little time', 'we talked over text first', 'you held my hand and didn’t say much', 'we didn’t try to solve it right now'] },
  { id: 'notready', text: 'I’m not ready to talk, but I want you to know…', endings: ['it’s not about you', 'I’m still here', 'I care about you', 'I’ll come back to this'] },
  { id: 'thanks', text: 'Something I appreciate about you…', endings: ['is how patient you are', 'is that you try', 'is how you make me laugh', 'is that you stay'] },
  { id: 'quiet', text: 'I’m quiet today because…', endings: ['I’m tired', 'my head is full', 'I’m recharging', 'I don’t know yet, and that’s okay'] },
  { id: 'later', text: 'Can we talk later about…', endings: ['what happened earlier', 'how we’re doing', 'plans for the weekend', 'something I’ve been thinking about'] },
]

// ---------- how to be with me ----------

export const manualSuggestions = {
  helps: ['A hug without words', 'Being left alone for a little while', 'A calm, slow voice', 'A snack or a drink', 'A walk together', 'Hearing that it’s not my fault', 'A text instead of a call'],
  avoid: ['Being asked “what’s wrong?” again and again', 'Being pushed to talk right now', 'Raised voices', 'Silence with no explanation', 'Big talks that come as a surprise'],
}

// ---------- question of the day ----------

const questions = [
  'What’s a tiny thing that made today better?',
  'If we could teleport anywhere for one afternoon, where would you pick?',
  'What’s a song that feels like you lately?',
  'What’s something you’re proud of that nobody noticed?',
  'What helps you feel safe when things get loud, inside or outside?',
  'What’s a smell that takes you straight back to a good memory?',
  'What do you wish people asked you more often?',
  'What’s one thing you’d like us to do more of?',
  'Which meal would you eat on your last day on Earth?',
  'What’s something small I do that you like?',
  'What’s a thing you’d like to learn, just for fun?',
  'When do you feel most like yourself?',
  'What’s a memory of us that makes you smile?',
  'What colour is your mood today, and why?',
  'What’s something you need less of right now?',
  'What’s something you’d like more of right now?',
  'What’s a tiny adventure we could have this month?',
  'Which movie or show feels like a warm blanket to you?',
  'What’s a compliment you’d actually like to hear?',
  'What’s something you’d like me to know about your week?',
]

export const todaysQuestion = () => questions[localDayNumber() % questions.length]

// ---------- date jar ----------

export const dateSuggestions = [
  'Cook something silly together',
  'Sunset walk, no phones',
  'Blanket-fort movie night',
  'Try a new café',
  'Thrift-shop treasure hunt',
  'Stargazing with snacks',
  'Draw each other badly',
  'Picnic anywhere',
]

export const dateSizes = { tiny: 'tiny (10 min)', small: 'small (an evening)', big: 'big (a day out)' } as const
export type DateSize = keyof typeof dateSizes

// ---------- weekly check-in ----------

export type WeeklyPrompt = 'rose' | 'thorn' | 'bud' | 'ask'

export const weeklyPrompts: { id: WeeklyPrompt; label: string; placeholder: string }[] = [
  { id: 'rose', label: 'A good moment this week', placeholder: 'Something that made you smile…' },
  { id: 'thorn', label: 'Something that was hard', placeholder: 'Only what you want to say…' },
  { id: 'bud', label: 'Something I’m looking forward to', placeholder: 'Big or tiny…' },
  { id: 'ask', label: 'One thing I’d love this week', placeholder: 'From you, from me, from the world…' },
]