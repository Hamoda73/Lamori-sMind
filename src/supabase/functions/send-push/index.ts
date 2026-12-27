// supabase/functions/send-push/index.ts
// @ts-ignore Deno resolves npm: specifiers at runtime.
import { createClient } from 'npm:@supabase/supabase-js@2'
// @ts-ignore Deno resolves npm: specifiers at runtime.
import webpush from 'npm:web-push@3'

declare const Deno: any

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!
const WEBHOOK_SECRET = Deno.env.get('WEBHOOK_SECRET')!

webpush.setVapidDetails('mailto:you@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

// Turns a freshly inserted row into a { recipientId, title, body, url } notification, or null to skip it.
function describe(table: string, record: Record<string, unknown>): { recipientId: string; title: string; body: string; url: string } | null {
  switch (table) {
    case 'signals':
      if (record.reply) return null // this insert is actually a reply-only update path; signals use UPDATE for replies, so skip
      return { recipientId: record.recipient_id as string, title: 'A little signal', body: String(record.kind ?? 'Something arrived'), url: '/my-day' }
    case 'love_letters':
      return { recipientId: record.recipient_id as string, title: 'A letter is waiting', body: String(record.title ?? ''), url: '/letters' }
    case 'needs':
      return { recipientId: record.recipient_id as string, title: 'Something to know', body: String(record.kind ?? ''), url: '/talk/needs' }
    case 'talk_messages':
      if (record.status !== 'sent') return null
      return { recipientId: record.recipient_id as string, title: 'Something in your later box', body: 'Open it whenever you’re ready', url: '/talk/inbox' }
    default:
      return null
  }
}

Deno.serve(async (req: { headers: { get: (arg0: string) => any }; json: () => { table: string; type: string; record: Record<string, unknown> } | PromiseLike<{ table: string; type: string; record: Record<string, unknown> }> }) => {
  if (req.headers.get('x-webhook-secret') !== WEBHOOK_SECRET) {
    return new Response('unauthorized', { status: 401 })
  }

  const payload = await req.json() as { table: string; type: string; record: Record<string, unknown> }
  if (payload.type !== 'INSERT') return new Response('ignored', { status: 200 })

  const info = describe(payload.table, payload.record)
  if (!info) return new Response('skipped', { status: 200 })

  const { data: subs } = await admin
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('user_id', info.recipientId)

  for (const sub of subs ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify({ title: info.title, body: info.body, url: info.url }),
      )
    } catch (err: unknown) {
      const code = (err as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) {
        await admin.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
      }
    }
  }

  return new Response('ok', { status: 200 })
})