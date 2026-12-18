'use client'

import { Suspense, useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { contact, site, socials } from '@/data'
import { CopyEmail } from './CopyEmail'

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string }

/** Only query prefill needs navigation state, so the complete contact page can remain statically rendered. */
function QueryPrefill({ formRef }: { formRef: RefObject<HTMLFormElement | null> }) {
  const params = useSearchParams()
  const search = params.toString()

  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const q = new URLSearchParams(search)
    const service = q.get('service')
    const pkg = q.get('package')
    const select = form.elements.namedItem('service') as HTMLSelectElement | null
    if (select && service && contact.options.includes(service)) select.value = service
    const message = form.elements.namedItem('message') as HTMLTextAreaElement | null
    if (message && pkg && !message.value) message.value = contact.messages.package.replace('{package}', pkg.slice(0, 40))
    if (message && q.get('call') && !message.value) message.value = contact.messages.call
  }, [search, formRef])

  return null
}

export function ContactForm({ defaultService = '' }: { defaultService?: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const formRef = useRef<HTMLFormElement>(null)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(body.error || contact.form.fallbackError)
      form.reset()
      setStatus({ kind: 'sent' })
    } catch (err) {
      const message = err instanceof TypeError ? contact.form.offlineError : (err as Error).message
      setStatus({ kind: 'error', message })
    }
  }

  if (status.kind === 'sent') {
    return (
      <div className="form-done" role="status">
        <h3>{contact.form.successTitle}</h3>
        <p>{contact.form.successBody}</p>
        <button type="button" className="btn btn-ghost" onClick={() => setStatus({ kind: 'idle' })}>
          {contact.form.sendAnother}
        </button>
      </div>
    )
  }

  return (
    <>
      <Suspense fallback={null}>
        <QueryPrefill formRef={formRef} />
      </Suspense>
      <form ref={formRef} className="contact-form" onSubmit={submit}>
      <div className="field-row">
        <label className="field">
          <span>{contact.form.name}</span>
          <input name="name" required maxLength={100} autoComplete="name" />
        </label>
        <label className="field">
          <span>{contact.form.email}</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" />
        </label>
      </div>
      <label className="field">
        <span>{contact.form.service}</span>
        <select name="service" defaultValue={defaultService}>
          <option value="">{contact.form.servicePlaceholder}</option>
          {contact.options.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{contact.form.message}</span>
        <textarea name="message" required minLength={10} maxLength={5000} rows={5} placeholder={contact.form.messagePlaceholder} />
      </label>
      {/* Honeypot: hidden from people, filled in by bots. The API route drops anything that sets it. */}
      <label className="hp" aria-hidden="true">
        {contact.form.website}
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="form-foot">
        <button className="btn" type="submit" disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? contact.form.sending : contact.form.send}
        </button>
        <p className="muted small">{contact.form.note}</p>
      </div>
      {status.kind === 'error' && (
        <p className="form-error" role="alert">
          {status.message} {contact.form.errorHelp} <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      )}
      </form>
    </>
  )
}

export function ContactSection({ defaultService, isPage = false }: { defaultService?: string; isPage?: boolean }) {
  const Title = isPage ? 'h1' : 'h2'
  return (
    <section id="contact" className="section section-alt contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div>
          <p className="kicker">{contact.page.eyebrow}</p>
          <Title id="contact-title" className="section-title">
            {contact.page.title}
          </Title>
          <p className="lead">
            {contact.page.lead.before}
            <Link href={contact.page.lead.to}>{contact.page.lead.linkLabel}</Link>
            {contact.page.lead.after}
          </p>
          <CopyEmail />
          <dl className="contact-facts">
            <div>
              <dt>{contact.facts.basedIn}</dt>
              <dd>{site.location}</dd>
            </div>
            <div>
              <dt>{contact.facts.phone}</dt>
              <dd className="inline-links">
                {site.phones.map((phone) => (
                  <a key={phone.href} href={phone.href}>
                    {phone.label}
                  </a>
                ))}
              </dd>
            </div>
            {socials.length > 0 && (
              <div>
                <dt>{contact.facts.elsewhere}</dt>
                <dd className="inline-links">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>
        <div data-reveal>
          <p className="form-or">{contact.page.formOr}</p>
          <ContactForm defaultService={defaultService} />
        </div>
      </div>
    </section>
  )
}
