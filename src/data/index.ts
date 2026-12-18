import aboutJson from './about.json'
import bookJson from './book.json'
import contactJson from './contact.json'
import globalJson from './global.json'
import homeJson from './home.json'
import legalJson from './legal.json'
import projectsJson from './projects.json'
import reelsJson from './reels.json'
import servicesJson from './services.json'
import workJson from './work.json'
import type {
  AboutCounterSource,
  AboutData,
  BookData,
  Category,
  ContactData,
  GlobalData,
  HomeData,
  LegalData,
  Project,
  ProjectsData,
  Reel,
  ReelsData,
  ServicesData,
  WorkData,
} from './types'

// The JSON files in this folder are the only source of page copy, links and media paths.
export const global = globalJson as GlobalData
export const home = homeJson as HomeData
export const services = servicesJson as ServicesData
export const about = aboutJson as AboutData
export const work = workJson as WorkData
export const contact = contactJson as ContactData
export const book = bookJson as BookData
export const legal = legalJson as LegalData
export const projects = (projectsJson as ProjectsData).projects as Project[]
export const reels = (reelsJson as ReelsData).reels as Reel[]

const envSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')

export const site = { ...global.site, url: envSiteUrl || global.site.url, phones: global.phones }
export const socials = global.socials
export const bookCall = '/book'

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)

export function projectsIn(categories: Category[]) {
  return projects.filter((p) => categories.includes(p.category))
}

export const byCategory = (category: Category) => projects.filter((p) => p.category === category)

/** Home and Work refer to projects by slug; a typo is caught by `npm run check-content`. */
export const homeProjects = home.workList.slugs.map(getProject).filter((p): p is Project => Boolean(p))

export const creditGroups = about.credits.groups.map((group) => ({
  ...group,
  rows: byCategory(group.category),
}))

export const creditTotal = creditGroups.reduce((total, group) => total + group.rows.length, 0)

export const counterValue = (source: AboutCounterSource): number => {
  switch (source) {
    case 'clients':
      return home.clients.names.length
    case 'projects':
      return projects.length
    case 'coreServices':
      return services.coreServices.length
    case 'languages':
      return about.languages.length
  }
}

export const stats = about.counters.map((counter) => ({ ...counter, value: counterValue(counter.source) }))

export const filterCount = (id: 'all' | Category) => (id === 'all' ? projects.length : byCategory(id).length)

export const nextProject = (project: Project) => projects[(projects.indexOf(project) + 1) % projects.length]

export const relatedService = (project: Project) => work.casePage.related[project.category]

export const pageMeta = {
  home: home.meta,
  work: work.meta,
  services: services.meta,
  about: about.meta,
  contact: contact.meta,
  book: book.meta,
  notFound: global.notFound.meta,
}
