// Validates the JSON content before a build. Run: npm run check-content
// Reports missing fields, broken media paths, duplicate slugs and unknown project references.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const load = (name) => JSON.parse(readFileSync(join(root, 'src/data', `${name}.json`), 'utf8'))
const global = load('global')
const home = load('home')
const services = load('services')
const about = load('about')
const work = load('work')
const contact = load('contact')
const book = load('book')
const legal = load('legal')
const { projects } = load('projects')
const { reels } = load('reels')

const errors = []
const fail = (where, message) => errors.push(`${where}: ${message}`)
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function object(value, where) {
  if (!isObject(value)) {
    fail(where, 'must be an object')
    return false
  }
  return true
}

function text(value, where, { allowEmpty = false } = {}) {
  if (typeof value !== 'string') return fail(where, 'must be a string')
  if (!allowEmpty && !value.trim()) return fail(where, 'is empty')
  if (value.includes('[ADD:')) fail(where, 'still contains an [ADD: …] marker; leave it empty instead')
}

function list(value, where, each) {
  if (!Array.isArray(value)) return fail(where, 'must be an array')
  value.forEach((item, i) => each(item, `${where}[${i}]`))
}

function textList(value, where, options) {
  list(value, where, (item, at) => text(item, at, options))
}

function oneOf(value, where, allowed) {
  if (!allowed.includes(value)) fail(where, `must be one of: ${allowed.join(', ')}`)
}

function unique(values, where) {
  const seen = new Set()
  for (const value of values) {
    if (seen.has(value)) fail(where, `duplicate value "${value}"`)
    seen.add(value)
  }
}

const categoryIds = ['ad-film', 'social', 'music-video']
const counterSources = ['clients', 'projects', 'coreServices', 'languages']

function asset(value, where, { allowEmpty = true, allowRemote = false } = {}) {
  if (value === undefined || value === null) {
    if (!allowEmpty) fail(where, 'is empty')
    return
  }
  if (typeof value !== 'string') return fail(where, 'must be a string')
  if (!value) {
    if (!allowEmpty) fail(where, 'is empty')
    return
  }
  if (value.startsWith('data:')) return fail(where, 'must be a file under public/assets or a hosted https:// URL, not an inline image')
  if (/^https?:\/\//i.test(value)) {
    if (!allowRemote) return fail(where, 'must be a file under public/assets')
    if (!/^https:\/\//i.test(value)) fail(where, 'must use https:// so the page stays secure')
    try {
      const url = new URL(value)
      if (!/^https?:$/.test(url.protocol)) fail(where, 'must be an http(s) URL')
    } catch {
      fail(where, 'must be a valid URL')
    }
    return
  }
  if (!value.startsWith('/assets/')) return fail(where, 'must be a /assets/ path or a hosted https:// URL')
  if (!existsSync(join(root, 'public', value))) fail(where, `file not found: public${value}`)
}

function image(value, where, { allowEmpty = true, allowRemote = true } = {}) {
  if (!object(value, where)) return
  asset(value.src, `${where}.src`, { allowEmpty, allowRemote })
  if (typeof value.alt !== 'string') fail(`${where}.alt`, 'must be a string')
  if (value.ratio !== undefined && !/^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/.test(value.ratio)) {
    fail(`${where}.ratio`, 'must look like 16/9')
  }
}

function video(value, where, options) {
  image(value, where, options)
  if (!isObject(value)) return
  asset(value.poster, `${where}.poster`, { allowRemote: true })
  // A local film needs its poster file; hosted and YouTube/Vimeo videos can fall back to the provider thumbnail.
  if (typeof value.src === 'string' && value.src.startsWith('/assets/') && !value.poster) {
    fail(`${where}.poster`, 'is required when the video is a local file')
  }
  if (value.webm !== undefined) asset(value.webm, `${where}.webm`, { allowRemote: true })
}

function meta(value, where) {
  if (!object(value, where)) return
  text(value.title, `${where}.title`)
  text(value.description, `${where}.description`)
  asset(value.image, `${where}.image`, { allowEmpty: false, allowRemote: true })
}

function links(value, where) {
  list(value, where, (link, at) => {
    if (!object(link, at)) return
    text(link.label, `${at}.label`)
    text(link.to ?? link.href, `${at}.to/href`)
    if (link.to !== undefined && !link.to.startsWith('/')) fail(`${at}.to`, 'must be a site path')
    if (link.href !== undefined && !/^(https?:|mailto:|tel:)/.test(link.href)) {
      fail(`${at}.href`, 'must be an http(s), mailto: or tel: link')
    }
  })
}

// ---------- global.json ----------
meta(global.notFound?.meta, 'global.notFound.meta')
if (object(global.site, 'global.site')) {
  text(global.site.name, 'global.site.name')
  text(global.site.shortName, 'global.site.shortName')
  text(global.site.description, 'global.site.description')
  text(global.site.location, 'global.site.location')
  text(global.site.footerLocation, 'global.site.footerLocation')
  if (typeof global.site.email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(global.site.email)) {
    fail('global.site.email', 'must be a valid email address')
  }
  if (typeof global.site.url !== 'string' || !/^https:\/\/[^/]+$/.test(global.site.url)) {
    fail('global.site.url', 'must be an origin such as https://example.com (no trailing slash)')
  }
}
if (object(global.theme, 'global.theme')) {
  if (!/^#[0-9a-f]{6}$/i.test(global.theme.color)) fail('global.theme.color', 'must be a six-digit hex colour')
  if (!/^#[0-9a-f]{6}$/i.test(global.theme.background)) fail('global.theme.background', 'must be a six-digit hex colour')
}
if (object(global.assets, 'global.assets')) {
  image(global.assets.logo, 'global.assets.logo', { allowEmpty: false })
  image(global.assets.logoInk, 'global.assets.logoInk', { allowEmpty: false })
  image(global.assets.favicon, 'global.assets.favicon', { allowEmpty: false })
  image(global.assets.appleTouchIcon, 'global.assets.appleTouchIcon', { allowEmpty: false })
  image(global.assets.shareImage, 'global.assets.shareImage', { allowEmpty: false })
  for (const key of ['width', 'height']) {
    if (!Number.isFinite(global.assets.shareImage?.[key]) || global.assets.shareImage[key] <= 0) {
      fail(`global.assets.shareImage.${key}`, 'must be a positive number')
    }
  }
}
list(global.phones, 'global.phones', (phone, at) => {
  if (!object(phone, at)) return
  text(phone.label, `${at}.label`)
  if (typeof phone.href !== 'string' || !phone.href.startsWith('tel:')) fail(`${at}.href`, 'must be a tel: link')
})
if (global.phones?.length === 0) fail('global.phones', 'add at least one phone number or remove the list')
links(global.nav, 'global.nav')
links(global.menu, 'global.menu')
for (const key of ['to']) {
  unique(global.nav?.map((item) => item[key]) ?? [], `global.nav.${key}`)
  unique(global.menu?.map((item) => item[key]) ?? [], `global.menu.${key}`)
}
if (object(global.ctas, 'global.ctas')) {
  for (const key of ['bookCall', 'allWork', 'allServices', 'sendMessage', 'allProjects']) text(global.ctas[key], `global.ctas.${key}`)
}
if (object(global.labels, 'global.labels')) {
  for (const key of [
    'skipLink',
    'brandAria',
    'mainNavAria',
    'sideMenuAria',
    'navigation',
    'menu',
    'openMenu',
    'closeMenu',
    'themeToggle',
    'socials',
    'more',
    'version',
    'location',
    'phone',
    'socialNavAria',
    'siteNavAria',
  ]) {
    text(global.labels[key], `global.labels.${key}`)
  }
  for (const group of ['copy', 'cursor', 'motion']) {
    if (!object(global.labels[group], `global.labels.${group}`)) continue
    for (const [key, value] of Object.entries(global.labels[group])) text(value, `global.labels.${group}.${key}`)
  }
}
if (object(global.footer, 'global.footer')) {
  textList(global.footer.headline, 'global.footer.headline')
  text(global.footer.version, 'global.footer.version')
  links(global.footer.moreLinks, 'global.footer.moreLinks')
  links(global.footer.legalLinks, 'global.footer.legalLinks')
}
links(global.socials, 'global.socials')
if (object(global.curtain, 'global.curtain')) {
  textList(global.curtain.greetings, 'global.curtain.greetings')
  if (object(global.curtain.labels, 'global.curtain.labels')) {
    for (const [path, label] of Object.entries(global.curtain.labels)) text(label, `global.curtain.labels["${path}"]`)
  }
}
if (object(global.notFound, 'global.notFound')) {
  for (const key of ['kicker', 'title', 'body', 'home', 'work', 'aria']) text(global.notFound[key], `global.notFound.${key}`)
}
if (object(global.seo, 'global.seo')) {
  textList(global.seo.knowsAbout, 'global.seo.knowsAbout')
  list(global.seo.areaServed, 'global.seo.areaServed', (item, at) => text(item, at))
  list(global.seo.sameAs, 'global.seo.sameAs', (item, at) => {
    text(item, at)
    if (typeof item === 'string' && item && !/^https?:\/\//.test(item)) fail(at, 'must be an http(s) link')
  })
  if (object(global.seo.address, 'global.seo.address')) {
    for (const key of ['locality', 'region', 'country']) text(global.seo.address[key], `global.seo.address.${key}`)
  }
}
if (object(global.manifest, 'global.manifest')) {
  for (const key of ['name', 'shortName', 'display']) text(global.manifest[key], `global.manifest.${key}`)
}
textList(global.robots?.disallow, 'global.robots.disallow', { allowEmpty: true })

// ---------- home.json ----------
meta(home.meta, 'home.meta')
if (object(home.hero, 'home.hero')) {
  video(home.hero.video?.desktop, 'home.hero.video.desktop')
  video(home.hero.video?.tall, 'home.hero.video.tall')
  video(home.hero.video?.hd, 'home.hero.video.hd')
  if (object(home.hero.location, 'home.hero.location')) {
    text(home.hero.location.prefix, 'home.hero.location.prefix')
    textList(home.hero.location.lines, 'home.hero.location.lines')
  }
  textList(home.hero.roleLines, 'home.hero.roleLines')
  text(home.hero.marquee, 'home.hero.marquee')
  text(home.hero.hiddenTitle, 'home.hero.hiddenTitle')
  if (object(home.hero.showreel, 'home.hero.showreel')) {
    text(home.hero.showreel.url, 'home.hero.showreel.url', { allowEmpty: true })
    if (home.hero.showreel.url && !/^https:\/\//.test(home.hero.showreel.url)) {
      fail('home.hero.showreel.url', 'must be an https link when set')
    }
    text(home.hero.showreel.label, 'home.hero.showreel.label')
  }
  if (object(home.hero.labels, 'home.hero.labels')) {
    for (const [key, value] of Object.entries(home.hero.labels)) text(value, `home.hero.labels.${key}`)
  }
}
if (object(home.problem, 'home.problem')) {
  text(home.problem.eyebrow, 'home.problem.eyebrow')
  textList(home.problem.lines, 'home.problem.lines')
  textList(home.problem.pains, 'home.problem.pains')
  text(home.problem.answer, 'home.problem.answer')
}
text(home.clients?.label, 'home.clients.label')
textList(home.clients?.names, 'home.clients.names')
text(home.workList?.label, 'home.workList.label')
textList(home.workList?.slugs, 'home.workList.slugs')
unique(home.workList?.slugs ?? [], 'home.workList.slugs')
text(home.reels?.label, 'home.reels.label')
if (object(home.quote, 'home.quote')) {
  text(home.quote.text, 'home.quote.text')
  text(home.quote.attribution, 'home.quote.attribution')
}
list(home.gallery?.rows, 'home.gallery.rows', (row, at) => {
  if (!Array.isArray(row)) return fail(at, 'must be an array of images')
  if (row.length === 0) fail(at, 'row is empty')
  row.forEach((item, i) => image(item, `${at}[${i}]`))
})
if (object(home.services, 'home.services')) {
  text(home.services.label, 'home.services.label')
  list(home.services.items, 'home.services.items', (item, at) => {
    if (!object(item, at)) return
    text(item.title, `${at}.title`)
    text(item.line, `${at}.line`)
  })
  links([home.services.link], 'home.services.link')
}
if (object(home.process, 'home.process')) {
  text(home.process.label, 'home.process.label')
  list(home.process.steps, 'home.process.steps', (step, at) => {
    if (!object(step, at)) return
    text(step.title, `${at}.title`)
    text(step.body, `${at}.body`)
    image(step.image, `${at}.image`)
  })
}
if (object(home.faq, 'home.faq')) {
  text(home.faq.label, 'home.faq.label')
  list(home.faq.items, 'home.faq.items', (item, at) => {
    if (!object(item, at)) return
    text(item.q, `${at}.q`)
    text(item.a, `${at}.a`)
  })
}

// ---------- projects.json ----------
const projectSlugs = new Set()
const projectList = Array.isArray(projects) ? projects : []
if (!Array.isArray(projects)) fail('projects', 'must be an array')
if (projectList.length === 0) fail('projects', 'add at least one project')
projectList.forEach((project, i) => {
  const at = `projects[${i}]`
  if (!object(project, at)) return
  if (typeof project.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
    fail(`${at}.slug`, 'must be a lowercase URL slug such as my-project')
  } else if (projectSlugs.has(project.slug)) {
    fail(`${at}.slug`, `duplicate slug "${project.slug}"`)
  } else {
    projectSlugs.add(project.slug)
  }
  for (const key of ['title', 'client', 'role', 'summary', 'kind']) text(project[key], `${at}.${key}`)
  if (project.headline !== undefined) text(project.headline, `${at}.headline`, { allowEmpty: true })
  textList(project.body, `${at}.body`, { allowEmpty: true })
  oneOf(project.category, `${at}.category`, categoryIds)
  textList(project.details, `${at}.details`)
  image(project.cover, `${at}.cover`)
  video(project.video, `${at}.video`)
  video(project.preview, `${at}.preview`)
  links(project.links, `${at}.links`)
})

const reelIds = new Set()
const reelList = Array.isArray(reels) ? reels : []
if (!Array.isArray(reels)) fail('reels', 'must be an array')
if (reelList.length === 0) fail('reels', 'add at least one reel')
reelList.forEach((reel, i) => {
  const at = `reels[${i}]`
  if (!object(reel, at)) return
  if (typeof reel.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(reel.id)) {
    fail(`${at}.id`, 'must be a lowercase URL slug such as my-reel')
  } else if (reelIds.has(reel.id)) {
    fail(`${at}.id`, `duplicate id "${reel.id}"`)
  } else {
    reelIds.add(reel.id)
  }
  text(reel.title, `${at}.title`)
  video(reel.video, `${at}.video`)
})

for (const [key, slugs] of [['home.workList.slugs', home.workList?.slugs]]) {
  for (const [i, slug] of (slugs ?? []).entries()) {
    if (!projectSlugs.has(slug)) fail(`${key}[${i}]`, `unknown project slug "${slug}"`)
  }
}

// ---------- work.json ----------
meta(work.meta, 'work.meta')
if (object(work.page, 'work.page')) {
  for (const key of ['eyebrow', 'title', 'srTitle']) text(work.page[key], `work.page.${key}`)
}
text(work.filterAria, 'work.filterAria')
list(work.filters, 'work.filters', (filter, at) => {
  if (!object(filter, at)) return
  oneOf(filter.id, `${at}.id`, ['all', ...categoryIds])
  text(filter.label, `${at}.label`)
})
unique(work.filters?.map((filter) => filter.id) ?? [], 'work.filters.id')
if (object(work.casePage, 'work.casePage')) {
  if (object(work.casePage.meta, 'work.casePage.meta')) {
    for (const [key, value] of Object.entries(work.casePage.meta)) text(value, `work.casePage.meta.${key}`)
  }
  for (const key of ['next', 'allWork', 'workAria', 'nextAria', 'bookAria', 'bookText', 'videoPlaceholder']) {
    text(work.casePage[key], `work.casePage.${key}`)
  }
  if (object(work.casePage.related, 'work.casePage.related')) {
    for (const category of categoryIds) {
      if (!object(work.casePage.related[category], `work.casePage.related.${category}`)) continue
      text(work.casePage.related[category].label, `work.casePage.related.${category}.label`)
      text(work.casePage.related[category].to, `work.casePage.related.${category}.to`)
    }
  } else {
    fail('work.casePage.related', 'must contain a link for every category')
  }
}

// ---------- services.json ----------
meta(services.meta, 'services.meta')
if (object(services.page, 'services.page')) {
  text(services.page.eyebrow, 'services.page.eyebrow')
  text(services.page.title, 'services.page.title')
  text(services.page.lead, 'services.page.lead')
  text(services.page.navAria, 'services.page.navAria')
  links(services.page.tabs, 'services.page.tabs')
}
textList(services.coreServices, 'services.coreServices')
if (object(services.packages, 'services.packages')) {
  for (const key of ['aria', 'howAria', 'processAria', 'priceLine', 'featuredBadge', 'ctaPrefix']) {
    text(services.packages[key], `services.packages.${key}`)
  }
  list(services.packages.items, 'services.packages.items', (item, at) => {
    if (!object(item, at)) return
    for (const key of ['id', 'name', 'tagline', 'service']) text(item[key], `${at}.${key}`)
    textList(item.includes, `${at}.includes`)
  })
  unique(services.packages.items?.map((item) => item.id) ?? [], 'services.packages.items.id')
}
if (object(services.artist, 'services.artist')) {
  for (const key of ['before', 'linkLabel', 'to']) text(services.artist[key], `services.artist.${key}`)
}
if (object(services.marketing, 'services.marketing')) {
  text(services.marketing.heading, 'services.marketing.heading')
  list(services.marketing.blocks, 'services.marketing.blocks', (block, at) => {
    if (!object(block, at)) return
    text(block.name, `${at}.name`)
    text(block.tagline, `${at}.tagline`)
  })
}
text(services.promoNote, 'services.promoNote')
if (object(services.subPages, 'services.subPages')) {
  for (const [slug, page] of Object.entries(services.subPages)) {
    const at = `services.subPages.${slug}`
    if (!object(page, at)) continue
    meta(page.meta, `${at}.meta`)
    for (const key of ['navLabel', 'label', 'title', 'lead', 'location', 'workSrTitle', 'howLabel', 'schemaName']) {
      text(page[key], `${at}.${key}`)
    }
    textList(page.categories, `${at}.categories`)
    page.categories?.forEach((category, i) => oneOf(category, `${at}.categories[${i}]`, categoryIds))
    if (object(page.ask, `${at}.ask`)) {
      text(page.ask.label, `${at}.ask.label`)
      text(page.ask.service, `${at}.ask.service`)
    }
  }
}
for (const option of [
  ...(services.packages?.items?.map((item) => item.service) ?? []),
  ...Object.values(services.subPages ?? {}).map((page) => page.ask?.service),
]) {
  if (option && !contact.options?.includes(option)) fail('contact.options', `does not include "${option}", so the form cannot preselect it`)
}

// ---------- about.json ----------
meta(about.meta, 'about.meta')
if (object(about.page, 'about.page')) {
  for (const key of ['eyebrow', 'title', 'intro']) text(about.page[key], `about.page.${key}`)
  if (object(about.page.deck, 'about.page.deck')) {
    text(about.page.deck.url, 'about.page.deck.url', { allowEmpty: true })
    if (about.page.deck.url && !/^https?:\/\//.test(about.page.deck.url)) {
      fail('about.page.deck.url', 'must be an http(s) link when set')
    }
    text(about.page.deck.label, 'about.page.deck.label')
  }
}
list(about.counters, 'about.counters', (counter, at) => {
  if (!object(counter, at)) return
  text(counter.label, `${at}.label`)
  oneOf(counter.source, `${at}.source`, counterSources)
})
if (object(about.why, 'about.why')) {
  text(about.why.title, 'about.why.title')
  list(about.why.items, 'about.why.items', (item, at) => {
    if (!object(item, at)) return
    text(item.title, `${at}.title`)
    text(item.body, `${at}.body`)
  })
}
if (object(about.credits, 'about.credits')) {
  text(about.credits.eyebrow, 'about.credits.eyebrow')
  text(about.credits.title, 'about.credits.title')
  list(about.credits.groups, 'about.credits.groups', (group, at) => {
    if (!object(group, at)) return
    text(group.title, `${at}.title`)
    oneOf(group.category, `${at}.category`, categoryIds)
  })
}
if (object(about.tools, 'about.tools')) {
  text(about.tools.title, 'about.tools.title')
  list(about.tools.groups, 'about.tools.groups', (group, at) => {
    if (!object(group, at)) return
    text(group.area, `${at}.area`)
    textList(group.items, `${at}.items`)
  })
}
textList(about.languages, 'about.languages')

// ---------- contact.json ----------
meta(contact.meta, 'contact.meta')
if (object(contact.page, 'contact.page')) {
  text(contact.page.eyebrow, 'contact.page.eyebrow')
  text(contact.page.title, 'contact.page.title')
  text(contact.page.formOr, 'contact.page.formOr')
  if (object(contact.page.lead, 'contact.page.lead')) {
    for (const key of ['before', 'linkLabel', 'to', 'after']) text(contact.page.lead[key], `contact.page.lead.${key}`)
  }
}
if (object(contact.facts, 'contact.facts')) {
  for (const key of ['basedIn', 'phone', 'elsewhere']) text(contact.facts[key], `contact.facts.${key}`)
}
if (object(contact.form, 'contact.form')) {
  for (const [key, value] of Object.entries(contact.form)) text(value, `contact.form.${key}`)
}
textList(contact.options, 'contact.options')
unique(contact.options ?? [], 'contact.options')
if (object(contact.messages, 'contact.messages')) {
  for (const [key, value] of Object.entries(contact.messages)) text(value, `contact.messages.${key}`)
}
if (object(contact.api, 'contact.api')) {
  for (const [group, values] of Object.entries(contact.api)) {
    if (!object(values, `contact.api.${group}`)) continue
    for (const [key, value] of Object.entries(values)) {
      if (typeof value === 'string') text(value, `contact.api.${group}.${key}`)
      else if (isObject(value)) {
        for (const [inner, innerValue] of Object.entries(value)) text(innerValue, `contact.api.${group}.${key}.${inner}`)
      }
    }
  }
}

// ---------- book.json ----------
meta(book.meta, 'book.meta')
if (object(book.page, 'book.page')) {
  for (const key of ['eyebrow', 'title', 'iframeTitle', 'fallbackBefore', 'fallbackLink', 'fallbackTo', 'fallbackAfter']) {
    text(book.page[key], `book.page.${key}`)
  }
  text(book.page.embedUrl, 'book.page.embedUrl', { allowEmpty: true })
  if (book.page.embedUrl && !/^https:\/\//.test(book.page.embedUrl)) {
    fail('book.page.embedUrl', 'must be an https link when set')
  }
}

// ---------- legal.json ----------
for (const name of ['privacy', 'terms']) {
  const page = legal[name]
  if (!object(page, `legal.${name}`)) continue
  text(page.title, `legal.${name}.title`)
  textList(page.body, `legal.${name}.body`, { allowEmpty: true })
}

// ---------- imageSizes.json ----------
try {
  const sizes = JSON.parse(readFileSync(join(root, 'src/data/imageSizes.json'), 'utf8'))
  if (!isObject(sizes)) fail('imageSizes', 'must be an object keyed by asset path')
  else {
    for (const [src, size] of Object.entries(sizes)) {
      asset(src, `imageSizes["${src}"]`, { allowEmpty: false })
      if (!Array.isArray(size) || size.length !== 2 || !size.every((n) => Number.isFinite(n) && n > 0)) {
        fail(`imageSizes["${src}"]`, 'must be [width, height]')
      }
    }
  }
} catch (error) {
  fail('imageSizes.json', error.message)
}

// ---------- report ----------
if (errors.length) {
  console.error(`Content check failed with ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n`)
  for (const error of errors) console.error(`  - ${error}`)
  console.error('\nFix the JSON in src/data and run npm run check-content again.')
  process.exit(1)
}

console.log(
  `Content check passed: ${projects.length} projects, ${reelList.length} reels, ${Object.keys(services.subPages ?? {}).length} service pages, ${home.gallery.rows.reduce((n, row) => n + row.length, 0)} gallery images, ${home.clients.names.length} clients.`,
)
