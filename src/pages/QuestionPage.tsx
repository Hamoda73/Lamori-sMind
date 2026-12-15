// src/pages/QuestionPage.tsx
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'
import { TalkHeader } from '../components/TalkHeader'
import { dayKey, todaysQuestion } from '../utils/talk'

type Answer = { id: string; user_id: string; day: string; question: string; answer: string }

export function QuestionPage() {
  const { userId, partnerName } = usePartner()
  const [rows, setRows] = useState<Answer[]>([])
  const [text, setText] = useState('')
  const [skipped, setSkipped] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle')

  const today = dayKey()
  const question = todaysQuestion()

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const { data } = await supabase.from('question_answers').select('*').order('day', { ascending: false }).limit(60)
    setRows((data as Answer[]) ?? [])
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['question_answers'], load)

  async function save() {
    if (!supabase || !userId || !text.trim()) return
    setStatus('saving')
    const { error } = await supabase
      .from('question_answers')
      .insert({ user_id: userId, day: today, question, answer: text.trim() })
    if (error) return setStatus('error')
    setStatus('idle')
    setText('')
    void load()
  }

  const mineToday = rows.find((r) => r.user_id === userId && r.day === today)
  const theirsToday = rows.find((r) => r.user_id !== userId && r.day === today)

  const days = Array.from(new Set(rows.filter((r) => r.day !== today).map((r) => r.day)))

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="something to wonder about"
        title="Question of the day"
        sub={`You each answer on your own. ${partnerName}’s answer only shows up after you’ve answered, never before.`}
      />

      <section className="day-section" aria-labelledby="q-today">
        <h2 id="q-today">{question}</h2>

        {mineToday ? (
          <>
            <article className="qa qa--mine">
              <p className="qa__who">You</p>
              <p>{mineToday.answer}</p>
            </article>
            {theirsToday ? (
              <article className="qa">
                <p className="qa__who">{partnerName}</p>
                <p>{theirsToday.answer}</p>
              </article>
            ) : (
              <p className="day-section__sub">{partnerName}’s answer will appear here whenever they’re ready.</p>
            )}
          </>
        ) : skipped ? (
          <p className="day-section__sub">That’s okay. Skipping is allowed.</p>
        ) : (
          <div className="send-box">
            <label htmlFor="q-answer">Your answer</label>
            <textarea id="q-answer" className="talk-input" rows={4} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
            <div className="composer__actions">
              <button className="login-submit" type="button" onClick={save} disabled={!text.trim() || status === 'saving'}>
                <span>{status === 'saving' ? 'Saving…' : 'Save my answer'}</span>
              </button>
              <button className="sign-out__button" type="button" onClick={() => setSkipped(true)}>Not today</button>
            </div>
            {status === 'error' && <p className="auth-message auth-message--error" role="alert">Couldn’t save. Try again?</p>}
          </div>
        )}
      </section>

      {days.length > 0 && (
        <section className="day-section">
          <details>
            <summary>Looking back</summary>
            {days.map((day) => {
              const mine = rows.find((r) => r.user_id === userId && r.day === day)
              const theirs = rows.find((r) => r.user_id !== userId && r.day === day)
              const q = (mine ?? theirs)?.question
              return (
                <div className="qa-day" key={day}>
                  <p className="talk-label">{new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {q}</p>
                  {mine && <article className="qa qa--mine"><p className="qa__who">You</p><p>{mine.answer}</p></article>}
                  {theirs && <article className="qa"><p className="qa__who">{partnerName}</p><p>{theirs.answer}</p></article>}
                </div>
              )
            })}
          </details>
        </section>
      )}
    </div>
  )
}