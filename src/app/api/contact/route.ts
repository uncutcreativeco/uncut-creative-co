import { getCloudflareContext } from '@opennextjs/cloudflare'
import content from '@/data/contact.json'
import { formatEmail, validateContact } from '@/lib/contact'

const api = content.api
const MAX_BODY = 20_000

const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

export function GET() {
  return json({ error: api.errors.method }, 405)
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const requestUrl = new URL(request.url)
  // OpenNext may use an internal URL; Host and the forwarded protocol retain the public request origin.
  const host = request.headers.get('host')
  const protocol = request.headers.get('x-forwarded-proto')
  if (host) requestUrl.host = host
  if (protocol === 'http' || protocol === 'https') requestUrl.protocol = `${protocol}:`
  if (origin && origin !== requestUrl.origin) return json({ error: api.errors.forbidden }, 403)
  if (!request.headers.get('content-type')?.includes('application/json')) return json({ error: api.errors.contentType }, 415)

  const raw = await request.text()
  if (raw.length > MAX_BODY) return json({ error: api.errors.bodyTooLong }, 413)

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json({ error: api.errors.badJson }, 400)
  }

  const result = validateContact(body)
  if (!result.ok) return json({ error: result.error }, 422)
  if (result.spam) return json({ ok: true })

  const { subject, text } = formatEmail(result.data)
  try {
    const { env } = getCloudflareContext()
    await env.EMAIL.send({
      to: env.CONTACT_TO,
      from: { email: env.CONTACT_FROM, name: api.email.fromName },
      replyTo: { email: result.data.email, name: result.data.name },
      subject,
      text,
    })
  } catch (error) {
    console.error('contact email failed', error)
    return json({ error: api.errors.delivery }, 502)
  }

  return json({ ok: true })
}
