import Link from 'next/link'
import { Packages } from '@/components/Packages'
import { services } from '@/data'

export function ServicesPage() {
  return (
    <div className="page">
      <header className="page-head wrap">
        <p className="label">{services.page.eyebrow}</p>
        <h1 className="page-title">{services.page.title}</h1>
        <p className="lead">{services.page.lead}</p>
        <nav className="service-links" aria-label={services.page.navAria}>
          {services.page.tabs.map((tab) => (
            <Link key={tab.to} href={tab.to} className="pill-link">
              {tab.label}
            </Link>
          ))}
        </nav>
      </header>
      <Packages />
    </div>
  )
}
