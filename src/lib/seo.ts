import { about, book, contact, getProject, global, home, projects, services, site, socials, work } from '@/data'

/** Content-driven titles, social cards, canonical paths, and structured data for every route. */
export type Meta = { title: string; description: string; path: string; type?: 'website'; image?: string; jsonLd?: object }

const absolute = (src: string) => (/^https?:\/\//i.test(src) ? src : site.url + src)

const shareImage = absolute(global.assets.shareImage.src)

const business = {
  '@type': 'ProfessionalService',
  '@id': `${site.url}/#business`,
  name: site.name,
  url: site.url,
  image: shareImage,
  email: site.email,
  telephone: site.phones.map((p) => p.label),
  description: site.description,
  address: {
    '@type': 'PostalAddress',
    addressLocality: global.seo.address.locality,
    addressRegion: global.seo.address.region,
    addressCountry: global.seo.address.country,
  },
  areaServed: global.seo.areaServed.map((name) => ({ '@type': 'State', name })),
  knowsAbout: global.seo.knowsAbout,
  sameAs: socials.map((s) => s.href),
}

const service = (name: string, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name,
  serviceType: name,
  url: `${site.url}${path}`,
  provider: { '@type': 'ProfessionalService', '@id': business['@id'], name: site.name, url: site.url },
  areaServed: business.areaServed,
})

const fixed: Record<string, Omit<Meta, 'path'>> = {
  '/': {
    title: home.meta.title,
    description: home.meta.description,
    image: home.meta.image,
    jsonLd: { '@context': 'https://schema.org', ...business },
  },
  '/work': {
    title: work.meta.title,
    description: work.meta.description,
    image: work.meta.image,
  },
  '/services': {
    title: services.meta.title,
    description: services.meta.description,
    image: services.meta.image,
  },
  '/book': {
    title: book.meta.title,
    description: book.meta.description,
    image: book.meta.image,
  },
  '/about': {
    title: about.meta.title,
    description: about.meta.description,
    image: about.meta.image,
    jsonLd: { '@context': 'https://schema.org', '@type': 'AboutPage', mainEntity: business },
  },
  '/contact': {
    title: contact.meta.title,
    description: contact.meta.description,
    image: contact.meta.image,
  },
}

for (const [slug, page] of Object.entries(services.subPages)) {
  fixed[`/services/${slug}`] = {
    title: page.meta.title,
    description: page.meta.description,
    image: page.meta.image,
    jsonLd: service(page.schemaName, `/services/${slug}`),
  }
}

export function metaFor(path: string): Meta {
  const clean = path.replace(/\/+$/, '') || '/'
  if (fixed[clean]) return { ...fixed[clean], path: clean }
  const project = clean.startsWith('/work/') ? getProject(clean.slice(6)) : undefined
  if (project) {
    const full = `${project.title} — ${project.client} | ${site.name}`
    return {
      title: full.length > 65 ? `${project.title} | ${site.name}` : full,
      description: `${project.summary} ${project.role} by ${site.name}.`,
      path: clean,
      image: project.cover.src || global.assets.shareImage.src,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.headline ?? project.title,
        description: project.summary,
        creator: { '@type': 'Organization', '@id': business['@id'], name: site.name },
        image: project.cover.src ? absolute(project.cover.src) : shareImage,
        url: site.url + clean,
      },
    }
  }
  return { title: global.notFound.meta.title, description: global.notFound.meta.description, path: clean, image: global.notFound.meta.image }
}

/** Every indexable URL, used by static route generation and the sitemap. */
export const publicPaths = [...Object.keys(fixed), ...projects.map((p) => `/work/${p.slug}`)]
