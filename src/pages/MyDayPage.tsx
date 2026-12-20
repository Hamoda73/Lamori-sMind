import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { usePartner } from '../hooks/usePartner'
import { ReplyBar } from '../components/StatusAndReply'
import { ReplyBox } from '../components/ReplyBox'
import { getLongDate } from '../utils/date'
import { PARTNER, moods, signals, type MoodKey, type SignalKey } from '../utils/moods'
import type { ReplyKey } from '../utils/Extras'

type SignalRow = {
  id: string
  sender_id: string
  kind: SignalKey
  note: string | null
  created_at: string
  reply: ReplyKey | null
}
type Song = { id: string; mood: string; title: string; artist: string | null; url: string | null; note: string | null }

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  return new Date(iso).toLocaleDateString()
}

export function MyDayPage() {
  const { session } = useAuth()
  const { partnerName } = usePartner()
  const userId = session?.user.id
  const [partnerId, setPartnerId] = useState<string | null>(null)
  const [rows, setRows] = useState<SignalRow[]>([])
  const [songs, setSongs] = useState<Song[]>([])
  const [mood, setMood] = useState<MoodKey | null>(null)
  const [picked, setPicked] = useState<SignalKey | null>(null)
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const [profile, feed, picks] = await Promise.all([
      supabase.from('profiles').select('partner_id').eq('id', userId).maybeSingle(),
      supabase.from('signals').select('*').order('created_at', { ascending: false }).limit(8),
      supabase.from('mood_songs').select('*'),
    ])
    setPartnerId(profile.data?.partner_id ?? null)
    setRows((feed.data as SignalRow[]) ?? [])
    setSongs((picks.data as Song[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  async function send() {
    if (!supabase || !userId || !partnerId || !picked) return
    setStatus('sending')
    const { error } = await supabase.from('signals').insert({
      sender_id: userId,
      recipient_id: partnerId,
      kind: picked,
      note: note.trim() || null,
    })
    if (error) return setStatus('error')
    setStatus('sent')
    setPicked(null)
    setNote('')
    void load()
  }

  const moodSongs = mood ? songs.filter((song) => song.mood === mood) : []

  return (
    <div className="day-page">
      <p className="eyebrow">{getLongDate()}</p>
      <h1>A day, your way.</h1>

      <section className="day-section" aria-labelledby="mood-title">
        <h2 id="mood-title">How are you feeling?</h2>
        <div className="chip-row">
          {(Object.keys(moods) as MoodKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`chip${mood === key ? ' chip--on' : ''}`}
              aria-pressed={mood === key}
              onClick={() => setMood(mood === key ? null : key)}
            >
              {moods[key].label}
            </button>
          ))}
        </div>

        {mood && (
          <div className="music-box">
            <p className="music-box__help">{moods[mood].help}</p>
            {moodSongs.length > 0 && (
              <ul className="song-list">
                {moodSongs.map((song) => (
                  <li key={song.id}>
                    <strong>{song.title}</strong>
                    {song.artist && <span> · {song.artist}</span>}
                    {song.note && <small>{song.note}</small>}
                    {song.url && (
                      <a href={song.url} target="_blank" rel="noreferrer">
                        Play <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <a
              className="text-link"
              href={`https://open.spotify.com/search/${encodeURIComponent(moods[mood].search)}`}
              target="_blank"
              rel="noreferrer"
            >
              More for this mood <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        )}
      </section>

      <section className="day-section" aria-labelledby="signal-title">
        <h2 id="signal-title">Let {PARTNER} know</h2>
        <p className="day-section__sub">One tap. You never have to explain, and no reply is expected.</p>
        {!partnerId && <p className="auth-message auth-message--error">Your accounts aren’t linked yet.</p>}
        <div className="signal-grid">
          {(Object.keys(signals) as SignalKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`signal${picked === key ? ' signal--on' : ''}`}
              aria-pressed={picked === key}
              onClick={() => {
                setPicked(picked === key ? null : key)
                setStatus('idle')
              }}
            >
              <span aria-hidden="true">{signals[key].symbol}</span>
              {signals[key].label}
            </button>
          ))}
        </div>

        {picked && (
          <div className="send-box">
            <label htmlFor="signal-note">Add a few words (optional)</label>
            <textarea
              id="signal-note"
              maxLength={280}
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <button className="login-submit" type="button" onClick={send} disabled={status === 'sending' || !partnerId}>
              <span>{status === 'sending' ? 'Sending…' : `Send “${signals[picked].label}”`}</span>
              <Send size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        {status === 'sent' && <p className="auth-message auth-message--success" role="status">Sent. That’s all you had to do.</p>}
        {status === 'error' && <p className="auth-message auth-message--error" role="alert">That didn’t go through. Try again?</p>}
      </section>

      {rows.length > 0 && (
        <section className="day-section" aria-labelledby="feed-title">
          <h2 id="feed-title">Recently</h2>
          <ul className="feed">
            {rows.map((row) => {
              const mine = row.sender_id === userId
              return (
                <li key={row.id}>
                  <span className="feed__who">{mine ? 'You sent' : 'Received'} · {timeAgo(row.created_at)}</span>
                  <strong>{signals[row.kind]?.label ?? row.kind}</strong>
                  {row.note && <p>“{row.note}”</p>}
                  {!mine && <small>{signals[row.kind]?.hint}</small>}
                  <ReplyBar row={row} mine={mine} onDone={load} />
                  {!mine && userId && partnerId && (
                    <ReplyBox
                      userId={userId}
                      partnerId={partnerId}
                      partnerName={partnerName}
                      target={{ type: 'signal', id: row.id, preview: signals[row.kind]?.label ?? row.kind }}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}