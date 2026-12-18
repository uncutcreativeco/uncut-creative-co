// Contact-form validation and email formatting. Pure functions, so test/contact.test.mjs can run them in Node.
import content from '../data/contact.json' with { type: 'json' }

const api = content.api

export type ContactInput = {
  name: string
  email: string
  phone: string
  service: string
  budget: string
  message: string
}

export type Validated = { ok: true; spam: boolean; data: ContactInput } | { ok: false; error: string }

const LIMITS = { name: 100, email: 200, phone: 40, service: 80, budget: 40, message: 5000 } as const
const EMAIL = /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/

// Strip line breaks from anything that lands in a mail header (subject, reply-to), so it can't inject headers.
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, ' ').trim()

export function validateContact(body: unknown): Validated {
  if (!body || typeof body !== 'object') return { ok: false, error: api.errors.sendJson }
  const b = body as Record<string, unknown>
  const str = (k: string) => (typeof b[k] === 'string' ? (b[k] as string) : '')

  // Honeypot filled in: report success so the bot moves on, but send nothing.
  if (str('website').trim()) return { ok: true, spam: true, data: emptyInput() }

  const data: ContactInput = {
    name: oneLine(str('name')),
    email: oneLine(str('email')),
    phone: oneLine(str('phone')),
    service: oneLine(str('service')),
    budget: oneLine(str('budget')),
    message: str('message').replace(/\r\n/g, '\n').trim(),
  }

  for (const [k, max] of Object.entries(LIMITS) as [keyof ContactInput, number][]) {
    if (data[k].length > max) return { ok: false, error: api.errors.tooLong.replace('{field}', k).replace('{max}', String(max)) }
  }
  if (!data.name) return { ok: false, error: api.errors.name }
  if (!EMAIL.test(data.email)) return { ok: false, error: api.errors.email }
  if (data.message.length < 10) return { ok: false, error: api.errors.message }
  return { ok: true, spam: false, data }
}

function emptyInput(): ContactInput {
  return { name: '', email: '', phone: '', service: '', budget: '', message: '' }
}

export function formatEmail(d: ContactInput) {
  const email = api.email
  const service = d.service || email.general
  const subject = email.subject.replace('{service}', service).replace('{name}', d.name).slice(0, 160)
  const text = [
    `${email.fields.name}:    ${d.name}`,
    `${email.fields.email}:   ${d.email}`,
    `${email.fields.phone}:   ${d.phone || email.empty}`,
    `${email.fields.service}: ${service || email.empty}`,
    `${email.fields.budget}:  ${d.budget || email.empty}`,
    '',
    d.message,
    '',
    email.footer,
  ].join('\n')
  return { subject, text }
}
