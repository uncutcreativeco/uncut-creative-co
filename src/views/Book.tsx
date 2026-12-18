import Link from 'next/link'
import { book } from '@/data'

/** The calendar stays hidden until a real Cal.com event is configured; the contact route always remains available. */
export function Book() {
  const page = book.page
  return (
    <div className="page wrap book">
      <header className="page-head">
        <p className="label">{page.eyebrow}</p>
        <h1 className="page-title">{page.title}</h1>
      </header>
      {page.embedUrl && <iframe className="cal-frame" src={page.embedUrl} title={page.iframeTitle} />}
      <p className="muted book-alt">
        {page.fallbackBefore} <Link href={page.fallbackTo}>{page.fallbackLink}</Link> {page.fallbackAfter}
      </p>
    </div>
  )
}
