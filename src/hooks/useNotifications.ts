import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { useLiveRefresh } from './useLiveRefresh'
import { signals, type SignalKey } from '../utils/moods'
import { replies, statuses, type ReplyKey, type StatusKey } from '../utils/Extras'
import { describeKind } from '../utils/talk'

export type Notice = { id: string; at: string; text: string; sub?: string; to: string }

type Row = Record<string, string | null>
type Profile = {
  id: string
  display_name: string | null
  partner_id: string | null
  status: StatusKey | null
  status_updated_at: string | null
}

const SEEN_EVENT = 'lamori-notif-seen'

// every table that can produce a notification
const WATCHED = [
  'signals',
  'plans',
  'love_letters',
  'needs',
  'talk_messages',
  'weekly_answers',
  'question_answers',
  'manual_items',
  'date_ideas',
  'profiles',
]

export function useNotifications() {
  const { session } = useAuth()
  const userId = session?.user.id
  const key = userId ? `lamori-notif-seen-${userId}` : ''
  const [items, setItems] = useState<Notice[]>([])
  const [partnerName, setPartnerName] = useState('They')
  const [lastSeen, setLastSeen] = useState(0)

  const readSeen = useCallback(() => {
    if (!key) return
    try {
      setLastSeen(Number(window.localStorage.getItem(key)) || 0)
    } catch {
      /* storage unavailable: everything just counts as new */
    }
  }, [key])

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const client = supabase
    const since = new Date(Date.now() - 14 * 86400000).toISOString()
    const sinceDay = since.slice(0, 10)
    const today = new Date().toLocaleDateString('en-CA')

    const { data: people } = await client
      .from('profiles')
      .select('id, display_name, partner_id, status, status_updated_at')
    const rows = (people as Profile[] | null) ?? []
    const me = rows.find((p) => p.id === userId)
    const partner = rows.find((p) => p.id === me?.partner_id)
    const name = partner?.display_name ?? 'They'
    setPartnerName(name)
    if (!partner) {
      setItems([])
      return
    }
    const partnerId = partner.id

    const newest = { ascending: false }
    const [incoming, replied, letters, needsIn, ended, messages, weekly, answers, manual, ideas, invites, answered] = await Promise.all([
      client.from('signals').select('*').eq('recipient_id', userId).gte('created_at', since).order('created_at', newest).limit(20),
      client.from('signals').select('*').eq('sender_id', userId).not('reply', 'is', null).gte('replied_at', since).order('replied_at', newest).limit(20),
      client.from('love_letters').select('*').eq('recipient_id', userId).gte('created_at', since).order('created_at', newest).limit(20),
      client.from('needs').select('*').eq('recipient_id', userId).gte('created_at', since).order('created_at', newest).limit(20),
      client.from('needs').select('*').eq('recipient_id', userId).not('ended_at', 'is', null).gte('ended_at', since).order('ended_at', newest).limit(20),
      client.from('talk_messages').select('*').eq('recipient_id', userId).eq('status', 'sent').gte('created_at', since).order('created_at', newest).limit(20),
      client.from('weekly_answers').select('*').eq('user_id', partnerId).eq('shared', true).gte('updated_at', since).order('updated_at', newest).limit(40),
      client.from('question_answers').select('*').eq('user_id', partnerId).gte('day', sinceDay).order('day', newest).limit(14),
      client.from('manual_items').select('*').eq('user_id', partnerId).eq('shared', true).gte('created_at', since).order('created_at', newest).limit(10),
      client.from('date_ideas').select('*').eq('user_id', partnerId).gte('created_at', since).order('created_at', newest).limit(10),
      client.from('plans').select('*').eq('recipient_id', userId).gte('created_at', since).order('created_at', newest).limit(20),
      client.from('plans').select('*').eq('sender_id', userId).gte('answered_at', since).order('answered_at', newest).limit(20),
    ])
    const list = (result: { data: unknown }) => (result.data as Row[] | null) ?? []

    const out: Notice[] = []
    const add = (id: string, at: string | null, text: string, to: string, sub?: string | null) => {
      if (at) out.push({ id, at, text, to, sub: sub ?? undefined })
    }

    for (const s of list(incoming)) {
      const kind = s.kind as SignalKey
      add(`s-${s.id}`, s.created_at, `${name}: ${signals[kind]?.label ?? kind}`, '/my-day', s.note ? `“${s.note}”` : null)
    }
    for (const s of list(replied)) {
      const reply = s.reply as ReplyKey
      add(`r-${s.id}`, s.replied_at, `${name} replied: ${replies[reply] ?? reply}`, '/my-day')
    }
    for (const l of list(letters)) add(`l-${l.id}`, l.created_at, `${name} left you a letter`, '/letters', l.title)
    for (const n of list(needsIn)) {
      add(`n-${n.id}`, n.created_at, `${name}: ${describeKind(n.kind ?? '')}`, '/talk/needs', n.note ? `“${n.note}”` : null)
    }
    for (const n of list(ended)) add(`e-${n.id}`, n.ended_at, `${name} is back`, '/talk/needs', describeKind(n.kind ?? ''))
    for (const m of list(messages)) {
      const at = m.deliver_at ?? m.created_at
      if (at && new Date(at).getTime() <= Date.now()) {
        add(`m-${m.id}`, at, `${name} left something in your later box`, '/talk/inbox', 'Open it whenever you’re ready')
      }
    }

    // weekly check-in: one line per week, however many answers she shared
    const weeks = new Map<string, { at: string; count: number }>()
    for (const w of list(weekly)) {
      if (!w.week || !w.updated_at) continue
      const prev = weeks.get(w.week)
      weeks.set(w.week, {
        at: prev && prev.at > w.updated_at ? prev.at : w.updated_at,
        count: (prev?.count ?? 0) + 1,
      })
    }
    for (const [week, info] of weeks) {
      add(`w-${week}`, info.at, `${name} shared ${info.count === 1 ? 'something' : `${info.count} things`} in the weekly check-in`, '/talk/weekly')
    }

    for (const a of list(answers)) {
      const at = a.created_at ?? (a.day ? `${a.day}T12:00:00` : null)
      add(`q-${a.id}`, at, `${name} answered ${a.day === today ? 'today’s question' : 'a question'}`, '/talk/question')
    }
    for (const m of list(manual)) add(`h-${m.id}`, m.created_at, `${name} shared something in “How to be with me”`, '/talk/manual', m.text)
    for (const d of list(ideas)) add(`d-${d.id}`, d.created_at, `${name} added to the date jar`, '/talk/dates', d.text)

    if (partner.status && partner.status_updated_at && partner.status_updated_at >= since) {
      add(`p-${partner.status_updated_at}`, partner.status_updated_at, `${name} is now: ${statuses[partner.status] ?? partner.status}`, '/')
    }

    for (const i of list(invites)) {
      add(`i-${i.id}`, i.created_at, `${name} invited you to ${i.kind === 'movie' ? 'a movie date' : 'a call'}`, '/plans', i.title)
    }
    for (const a of list(answered)) {
      add(`a-${a.id}-${a.status}`, a.answered_at, `${name} ${a.status === 'accepted' ? 'said yes ♡' : 'can’t make it'}`, '/plans', a.title)
    }

    out.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    setItems(out.slice(0, 40))
  }, [userId])

  useEffect(() => {
    readSeen()
    window.addEventListener(SEEN_EVENT, readSeen)
    return () => window.removeEventListener(SEEN_EVENT, readSeen)
  }, [readSeen])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(WATCHED, load)

  const markSeen = useCallback(() => {
    if (!key) return
    try {
      window.localStorage.setItem(key, String(Date.now()))
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(SEEN_EVENT))
  }, [key])

  const unread = items.filter((i) => new Date(i.at).getTime() > lastSeen).length
  return { items, unread, lastSeen, markSeen, partnerName }
}