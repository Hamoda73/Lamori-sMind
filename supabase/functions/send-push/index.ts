import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

const env = (k) => Deno.env.get(k)
webpush.setVapidDetails('https://lamori-smind.onrender.com', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))

const messages = {
  signals: (r) => ['A little signal', String(r.kind ?? 'Something arrived'), '/my-day'],
  love_letters: (r) => ['A letter is waiting', String(r.title ?? ''), '/letters'],
  needs: (r) => ['Something to know', String(r.kind ?? ''), '/talk/needs'],
  talk_messages: (r) => r.status === 'sent' ? ['Something in your later box', 'Open it whenever you are ready', '/talk/inbox'] : null,
}

const reply = (data) => new Response(JSON.stringify(data), { status: 200 })

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) {
    return new Response('unauthorized', { status: 401 })
  }
  const { table, record } = await req.json()
  const message = messages[table]?.(record)
  if (!message) return reply({ skipped: table })

  const [title, body, url] = message
  const { data: subs, error } = await admin
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('user_id', record.recipient_id)
  if (error) return reply({ dbError: error.message })

  const results = []
  for (const s of subs) {
    try {
      const res = await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title, body, url }),
      )
      results.push({ sent: res.statusCode })
    } catch (e) {
      results.push({ failed: e.statusCode ?? null, reason: e.body || e.message })
      if (e.statusCode === 404 || e.statusCode === 410) {
        await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint)
      }
    }
  }
  return reply({ table, recipient: record.recipient_id, phones: subs.length, results })
})
