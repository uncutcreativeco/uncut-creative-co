import Link from 'next/link'
import { about, bookCall, creditGroups, creditTotal, global, stats } from '@/data'
import type { Project } from '@/data/types'

function CreditRow({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="credit">
      <span className="credit-title">{project.title}</span>
      <span className="credit-artist">{project.client}</span>
      <span className="credit-role">{project.role}</span>
      <span className="credit-year" />
      <span className="credit-go" aria-hidden="true">→</span>
    </Link>
  )
}

export function About() {
  return (
    <div className="page about">
      <header className="page-head wrap">
        <p className="label">{about.page.eyebrow}</p>
        <h1 className="page-title">{about.page.title}</h1>
        <p className="lead">{about.page.intro}</p>
        <div className="about-ctas">
          {about.page.deck.url && (
            <a className="btn" href={about.page.deck.url} download>
              {about.page.deck.label}
            </a>
          )}
          <Link href={bookCall} className="btn btn-ghost">
            {global.ctas.bookCall}
          </Link>
        </div>
        <dl className="about-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="wrap section-tight" aria-labelledby="xp-title">
        <h2 id="xp-title" className="section-title small">
          {about.why.title}
        </h2>
        <ol className="xp">
          {about.why.items.map((item, i) => (
            <li key={item.title}>
              <p className="xp-when">{String(i + 1).padStart(2, '0')}</p>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section section-alt" aria-labelledby="all-credits-title">
        <div className="wrap">
          <p className="label">
            {about.credits.eyebrow} · {creditTotal}
          </p>
          <h2 id="all-credits-title" className="section-title small">
            {about.credits.title}
          </h2>
          {creditGroups.map((group) => (
            <section key={group.title} className="credit-group" aria-label={group.title}>
              <h3>
                {group.title} <span>{group.rows.length}</span>
              </h3>
              <ul className="credit-list">
                {group.rows.map((project) => (
                  <li key={project.slug}>
                    <CreditRow project={project} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className="wrap section-tight" aria-labelledby="tools-title">
        <h2 id="tools-title" className="section-title small">
          {about.tools.title}
        </h2>
        <div className="tools">
          {about.tools.groups.map((group) => (
            <div key={group.area}>
              <h3>{group.area}</h3>
              <ul className="tags">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
