// src/pages/InboxPage.tsx
import { useCallback, useEffect, useState } from 'react'
import { PencilLine } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { usePartner } from '../hooks/usePartner'
import { useLiveRefresh } from '../hooks/useLiveRefresh'
import { useSignedUrl } from '../hooks/useSignedUrl'
import { Composer } from '../components/Composer'
import { ReplyBox } from '../components/ReplyBox'
import { TalkHeader } from '../components/TalkHeader'
import { formatWhen, timeAgo } from '../utils/talk'
import type { TalkMessage } from '../utils/talkMessage'

function preview(msg: TalkMessage) {
  if (msg.body) return msg.body.length > 90 ? `${msg.body.slice(0, 90)}…` : msg.body
  if (msg.kind === 'voice') return 'A voice note'
  if (msg.kind === 'doodle') return 'A doodle'
  if (msg.kind === 'photo') return 'A photo'
  return 'A message'
}

function ReceivedCard({
  msg,
  from,
  opened,
  onOpen,
  userId,
  partnerId,
}: {
  msg: TalkMessage
  from: string
  opened: boolean
  onOpen: (id: string) => void
  userId: string | null
  partnerId: string | null
}) {
  const url = useSignedUrl(msg.media_path, opened)

  return (
    <article className={`msg${opened ? '' : ' msg--sealed'}`}>
      <p className="msg__meta">
        From {from} · {timeAgo(msg.deliver_at ?? msg.created_at)}
        {msg.no_reply_needed && <span className="msg__pill">no reply needed</span>}
      </p>
      {opened ? (
        <>
          {msg.reply_preview && <p className="msg__quote">↩ In reply to: {msg.reply_preview}</p>}
          {msg.body && <p className="msg__body">{msg.body}</p>}
          {msg.kind === 'voice' && (url ? <audio controls src={url} /> : <small>Loading…</small>)}
          {msg.kind === 'doodle' && (url ? <img className="msg__doodle" src={url} alt={`A doodle from ${from}`} /> : <small>Loading…</small>)}
          {msg.kind === 'photo' && (url ? <img className="msg__photo" src={url} alt={`A photo from ${from}`} /> : <small>Loading…</small>)}
          {userId && partnerId && (
            <ReplyBox
              userId={userId}
              partnerId={partnerId}
              partnerName={from}
              target={{ type: 'message', id: msg.id, preview: preview(msg) }}
            />
          )}
        </>
      ) : (
        <button type="button" className="text-link" onClick={() => onOpen(msg.id)}>
          Open when I’m ready
        </button>
      )}
    </article>
  )
}

export function InboxPage() {
  const { userId, partnerId, partnerName } = usePartner()
  const [messages, setMessages] = useState<TalkMessage[]>([])
  const [opened, setOpened] = useState<Set<string>>(new Set())
  const [composer, setComposer] = useState<{ draft: TalkMessage | null } | null>(null)
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    const [msgs, opens] = await Promise.all([
      supabase.from('talk_messages').select('*').order('created_at', { ascending: false }).limit(60),
      supabase.from('talk_opens').select('message_id'),
    ])
    setMessages((msgs.data as TalkMessage[]) ?? [])
    setOpened(new Set(((opens.data as { message_id: string }[]) ?? []).map((o) => o.message_id)))
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])
  useLiveRefresh(['talk_messages', 'talk_opens'], load)

  async function openMessage(id: string) {
    if (!supabase || !userId) return
    setOpened((prev) => new Set(prev).add(id))
    await supabase
      .from('talk_opens')
      .upsert({ message_id: id, user_id: userId }, { onConflict: 'message_id,user_id', ignoreDuplicates: true })
  }

  async function takeBack(id: string) {
    if (!supabase) return
    await supabase.from('talk_messages').update({ status: 'draft', deliver_at: null }).eq('id', id)
    setNotice('Moved back to drafts.')
    void load()
  }

  async function removeDraft(msg: TalkMessage) {
    if (!supabase || !window.confirm('Delete this draft?')) return
    await supabase.from('talk_messages').delete().eq('id', msg.id)
    if (msg.media_path) await supabase.storage.from('talk-media').remove([msg.media_path])
    void load()
  }

  const received = messages.filter((m) => m.recipient_id === userId && m.status === 'sent')
  const waiting = received.filter((m) => !opened.has(m.id))
  const seen = received.filter((m) => opened.has(m.id))
  const sent = messages.filter((m) => m.sender_id === userId && m.status === 'sent')
  const drafts = messages.filter((m) => m.sender_id === userId && m.status === 'draft')

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="open when you’re ready"
        title="Later box"
        sub={`Messages wait here until you open them. ${partnerName} can’t see when you do, or whether you did.`}
      />

      {notice && <p className="auth-message auth-message--success" role="status">{notice}</p>}

      {composer && userId && partnerId ? (
        <Composer
          userId={userId}
          partnerId={partnerId}
          partnerName={partnerName}
          draft={composer.draft}
          onClose={() => setComposer(null)}
          onSaved={(message) => {
            setComposer(null)
            setNotice(message)
            void load()
          }}
        />
      ) : (
        <button
          type="button"
          className="login-submit"
          disabled={!partnerId}
          onClick={() => {
            setNotice('')
            setComposer({ draft: null })
          }}
        >
          <span>Write something for {partnerName}</span>
          <PencilLine size={18} aria-hidden="true" />
        </button>
      )}

      <section className="day-section" aria-labelledby="inbox-waiting">
        <h2 id="inbox-waiting">Waiting for you</h2>
        {waiting.length === 0 && <p className="day-section__sub">Nothing waiting. Quiet is fine too.</p>}
        {waiting.map((m) => (
          <ReceivedCard key={m.id} msg={m} from={partnerName} opened={false} onOpen={openMessage} userId={userId} partnerId={partnerId} />
        ))}
      </section>

      {seen.length > 0 && (
        <section className="day-section" aria-labelledby="inbox-seen">
          <h2 id="inbox-seen">Opened</h2>
          {seen.map((m) => (
            <ReceivedCard key={m.id} msg={m} from={partnerName} opened onOpen={openMessage} userId={userId} partnerId={partnerId} />
          ))}
        </section>
      )}

      {drafts.length > 0 && (
        <section className="day-section" aria-labelledby="inbox-drafts">
          <h2 id="inbox-drafts">Drafts</h2>
          {drafts.map((m) => (
            <article className="msg" key={m.id}>
              <p className="msg__body">{preview(m)}</p>
              <div className="composer__actions">
                <button type="button" className="text-link" onClick={() => setComposer({ draft: m })}>Keep writing</button>
                <button type="button" className="sign-out__button" onClick={() => removeDraft(m)}>Delete</button>
              </div>
            </article>
          ))}
        </section>
      )}

      {sent.length > 0 && (
        <section className="day-section" aria-labelledby="inbox-sent">
          <h2 id="inbox-sent">You sent</h2>
          {sent.map((m) => {
            const later = m.deliver_at && new Date(m.deliver_at).getTime() > Date.now()
            return (
              <article className="msg" key={m.id}>
                <p className="msg__meta">
                  {later && m.deliver_at ? `Arrives ${formatWhen(m.deliver_at)}` : `Delivered · ${timeAgo(m.deliver_at ?? m.created_at)}`}
                </p>
                {m.reply_preview && <p className="msg__quote">↩ In reply to: {m.reply_preview}</p>}
                <p className="msg__body">{preview(m)}</p>
                {later && (
                  <button type="button" className="sign-out__button" onClick={() => takeBack(m.id)}>
                    Move back to drafts
                  </button>
                )}
              </article>
            )
          })}
        </section>
      )}
    </div>
  )
}