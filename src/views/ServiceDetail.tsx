import Link from 'next/link'
import { WorkList } from '@/components/WorkList'
import { bookCall, global, home, projectsIn, services } from '@/data'
import { NotFound } from './NotFound'

/** A service page: selected work, the shared four-step process, and a direct way to start. */
export function ServiceDetail({ service }: { service: string }) {
  const d = services.subPages[service]
  if (!d) return <NotFound />
  return (
    <div className="page">
      <header className="page-head wrap">
        <p className="label">{d.label}</p>
        <h1 className="page-title">{d.title}</h1>
        <p className="lead">{d.lead}</p>
        <p className="muted">{d.location}</p>
      </header>
      <section className="wrap" aria-labelledby="work-title">
        <h2 id="work-title" className="sr-only">
          {d.workSrTitle}
        </h2>
        <WorkList items={projectsIn(d.categories)} byClient />
      </section>
      <section className="wrap steps" aria-labelledby="how-title">
        <h2 id="how-title" className="label">
          {d.howLabel}
        </h2>
        <ol>
          {home.process.steps.map((s, i) => (
            <li key={s.title}>
              <span className="step-n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        {d.marketing && (
          <div className="care-grid">
            {services.marketing.blocks.map((block) => (
              <div key={block.name} className="care">
                <div>
                  <h3>{block.name}</h3>
                  <p className="muted">{block.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="muted">{services.promoNote}</p>
        <div className="about-ctas">
          <Link href={bookCall} className="btn">
            {global.ctas.bookCall}
          </Link>
          <Link href={`/contact?service=${encodeURIComponent(d.ask.service)}`} className="btn btn-ghost">
            {d.ask.label}
          </Link>
        </div>
      </section>
    </div>
  )
}
