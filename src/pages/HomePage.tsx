import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { StatusBar } from '../components/StatusAndReply'
import { Billboard } from '../components/Billboard'
import { TalkSummary } from '../components/TalkSummary'
import { ReasonsReceipt, TodayReceipt } from '../components/Receipts'
import { getGreeting, getLongDate } from '../utils/date'
import { LastSeen } from '../components/LastSeen'
import { PushToggle } from '../components/PushToggle'

const fallbackNotes = [
  'Nothing is expected of you today. Just so you know.',
  'You’re easier to love than you think.',
  'Soft day, soft heart. Both are allowed.',
  'You don’t have to be okay to be welcome here.',
  'Go drink some water, then be proud of yourself for no reason.',
  'You’re a lot of people’s favorite person.',
  'Take the long way somewhere today.',
]

const questions = [
  'What’s a small thing that made you smile this week?',
  'If today had a color, what would it be?',
  'What song feels like you right now?',
  'What would you tell yourself a year ago?',
  'What’s something you’d love to do, just for fun?',
  'What do you want to be a little gentler about?',
  'Which place feels the most like home to you?',
]

type Profile = { id: string; display_name: string | null; partner_id: string | null }
type Flutter = { kind: 'miss_you' | 'thinking_of_you'; created_at: string }

const today = () => new Date().toLocaleDateString('en-CA')
const dayNumber = () => Math.floor(Date.now() / 86400000)

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return 'a little while ago'
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  return 'yesterday'
}

export function HomePage() {
  const { session } = useAuth()
  const userId = session?.user.id
  const [me, setMe] = useState<Profile | null>(null)
  const [partner, setPartner] = useState<Profile | null>(null)
  const [notes, setNotes] = useState<string[]>([])
  const [flutter, setFlutter] = useState<Flutter | null>(null)
  const [opened, setOpened] = useState(false)
  const [sent, setSent] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [q, setQ] = useState(dayNumber() % questions.length)

  useEffect(() => {
    try {
      setOpened(window.localStorage.getItem(`lamori-note-${today()}`) === '1')
    } catch {
      /* storage unavailable: note just stays sealed */
    }
  }, [])

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const since = new Date(Date.now() - 48 * 3600 * 1000).toISOString()
    const [profiles, noteRes, flutterRes] = await Promise.all([
      supabase.from('profiles').select('id, display_name, partner_id'),
      supabase.from('daily_notes').select('message').eq('recipient_id', userId).order('created_at'),
      supabase
        .from('signals')
        .select('kind, created_at')
        .eq('recipient_id', userId)
        .in('kind', ['miss_you', 'thinking_of_you'])
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(1),
    ])
    const rows = (profiles.data as Profile[]) ?? []
    const mine = rows.find((p) => p.id === userId) ?? null
    setMe(mine)
    setPartner(rows.find((p) => p.id === mine?.partner_id) ?? null)
    setNotes(((noteRes.data as { message: string }[]) ?? []).map((n) => n.message))
    setFlutter(((flutterRes.data as Flutter[]) ?? [])[0] ?? null)
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  function openNote() {
    setOpened(true)
    try {
      window.localStorage.setItem(`lamori-note-${today()}`, '1')
    } catch {
      /* ignore */
    }
  }

  async function sendFlutter(kind: 'thinking_of_you' | 'miss_you') {
    if (!supabase || !userId || !me?.partner_id) return
    setSent('sending')
    const { error } = await supabase
      .from('signals')
      .insert({ sender_id: userId, recipient_id: me.partner_id, kind })
    setSent(error ? 'error' : 'sent')
  }

  const pool = notes.length > 0 ? notes : fallbackNotes
  const note = pool[dayNumber() % pool.length]
  const partnerName = partner?.display_name ?? 'them'

  return (
    <div className="home-page">
      <section className="home-intro">
        <p className="eyebrow">{getLongDate()}</p>
        <h1>
          {getGreeting()}
          {me?.display_name ? `, ${me.display_name}` : ''}.<br />
          Glad you’re here.
        </h1>
        <p className="home-intro__body">No tasks, no pressure. Just a soft place to land.</p>
        <LastSeen />

<PushToggle hideWhenOn />
      </section>

      <p><Link className="chip chip--on" to="/plans">🎬 📞 Movie dates and calls</Link></p>

      <TalkSummary />

      {flutter && (
        <aside className="flutter-banner" role="status">
          <span aria-hidden="true">✦</span>
          <p>
            {flutter.kind === 'miss_you' ? `${partnerName} misses you.` : `${partnerName} was thinking of you.`}
            <small> {timeAgo(flutter.created_at)} · no reply needed</small>
          </p>
        </aside>
      )}

      <section className="note-card" aria-labelledby="note-title">
        <p className="eyebrow">for today</p>
        <h2 id="note-title">A little note</h2>
        {opened ? (
          <div className="note-card__body">
            <p>{note}</p>
            {notes.length > 0 && partner && <small>from {partnerName}</small>}
          </div>
        ) : (
          <button type="button" className="note-card__seal" onClick={openNote}>
            <span aria-hidden="true">♡</span>
            Tap to open
          </button>
        )}
      </section>

      <Billboard />

      <section className="day-section" aria-labelledby="hello-title">
        <h2 id="hello-title">Send {partnerName} a little hello</h2>
        <p className="day-section__sub">One tap, no words. {partnerName} gets it, and nothing is expected back.</p>
        <div className="flutter-actions">
          <button type="button" className="chip chip--on" disabled={sent === 'sending' || !me?.partner_id} onClick={() => sendFlutter('thinking_of_you')}>
            Thinking of you ✦
          </button>
          <button type="button" className="chip" disabled={sent === 'sending' || !me?.partner_id} onClick={() => sendFlutter('miss_you')}>
            I miss you ♡
          </button>
        </div>
        {sent === 'sent' && <p className="auth-message auth-message--success" role="status">Sent. That’s all you had to do.</p>}
        {sent === 'error' && <p className="auth-message auth-message--error" role="alert">That didn’t go through. Try again?</p>}
      </section>

      <StatusBar />

      <section className="question-card" aria-labelledby="q-title">
        <p className="eyebrow" id="q-title">something to wonder about</p>
        <p className="question-card__q">{questions[q]}</p>
        <div className="question-card__actions">
          <Link className="text-link" to="/journal">
            Write about it <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button type="button" className="sign-out__button" onClick={() => setQ((q + 1) % questions.length)}>
            Another one
          </button>
        </div>
      </section>

      <section className="receipts" aria-label="Little receipts">
        <TodayReceipt name={me?.display_name ?? 'you'} />
        <ReasonsReceipt cashier={partner?.display_name ?? 'someone who adores you'} />
      </section>

      <section className="home-links" aria-label="Explore Lamori’s Mind">
        <Link className="home-link-card" to="/letters">
          <span className="home-link-card__number" aria-hidden="true">✉</span>
          <span><strong>Letters</strong><small>Words saved for when you need them.</small></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <Link className="home-link-card" to="/my-day">
          <span className="home-link-card__number" aria-hidden="true">☾</span>
          <span><strong>My day</strong><small>Music for your mood.</small></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <Link className="home-link-card" to="/journal">
          <span className="home-link-card__number" aria-hidden="true">✦</span>
          <span><strong>Journal</strong><small>Just for you. Messy is fine.</small></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <Link className="home-link-card" to="/breathe">
          <span className="home-link-card__number" aria-hidden="true">○</span>
          <span><strong>Breathe</strong><small>One slow minute.</small></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}