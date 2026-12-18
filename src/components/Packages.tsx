import Link from 'next/link'
import { home, services } from '@/data'

export function Packages() {
  const packages = services.packages
  return (
    <section id="packages" className="packages" aria-label={packages.aria}>
      <div className="wrap">
        <h2 className="sr-only">{packages.howAria}</h2>
        <ol className="process" aria-label={packages.processAria}>
          {home.process.steps.map((p, i) => (
            <li key={p.title}>
              <span className="process-n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>

        <h2 className="sr-only">{packages.aria}</h2>
        <ul className="package-grid">
          {packages.items.map((p) => (
            <li key={p.id} className="package" data-featured={p.featured ?? false}>
              {p.featured && <p className="price-flag">{packages.featuredBadge}</p>}
              <h3>{p.name}</h3>
              <p className="package-from">{packages.priceLine}</p>
              <p className="package-tagline">{p.tagline}</p>
              <ul>
                {p.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <Link
                href={`/contact?service=${encodeURIComponent(p.service)}&package=${encodeURIComponent(p.name)}`}
                className={p.featured ? 'btn' : 'btn btn-ghost'}
              >
                {packages.ctaPrefix} {p.name}
              </Link>
            </li>
          ))}
        </ul>
        <p className="muted package-artists">
          {services.artist.before} <Link href={services.artist.to}>{services.artist.linkLabel}</Link>
        </p>

        <h2 className="group-label after-launch">{services.marketing.heading}</h2>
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
      </div>
    </section>
  )
}
