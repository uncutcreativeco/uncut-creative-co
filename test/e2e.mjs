// End-to-end checks against `opennextjs-cloudflare preview` (http://127.0.0.1:8787).
// Run npm run preview, then npm run test:e2e. Set BASE_URL to test `next start` or another host.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const load = (name) => JSON.parse(readFileSync(join(root, 'src/data', `${name}.json`), 'utf8'))
const global = load('global')
const home = load('home')
const services = load('services')
const about = load('about')
const work = load('work')
const contact = load('contact')
const book = load('book')
const { projects } = load('projects')
const { reels } = load('reels')

const projectFor = (slug) => projects.find((project) => project.slug === slug)
const countFor = (id) => (id === 'all' ? projects.length : projects.filter((project) => project.category === id).length)
const halfClients = Math.ceil(home.clients.names.length / 2)
const sitemapCount = 6 + Object.keys(services.subPages).length + projects.length
const statValue = (source) =>
  ({ clients: home.clients.names.length, projects: projects.length, coreServices: services.coreServices.length, languages: about.languages.length })[source]
const ratioValue = (ratio) => {
  const [w, h] = ratio.split('/').map(Number)
  return w / h
}
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const labelPattern = (value) => new RegExp(`^${escapeRegExp(value)}`)
const filterButton = (page, id) => page.getByRole('button', { name: labelPattern(work.filters.find((filter) => filter.id === id).label) })

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8787'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const results = []
const check = (name, ok, extra = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra && !ok ? '  — ' + extra : ''}`)

async function newPage(w = 1280, h = 800, opts = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce', ...opts })
  page.errors = []
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    // Chrome logs these deprecation/permission notices for third-party players (Vimeo, YouTube); not our code.
    if (/^Permissions policy violation: (unload|compute-pressure) is not allowed in this document\.?$/.test(m.text())) return
    page.errors.push(m.text())
  })
  page.on('pageerror', (e) => page.errors.push(e.message))
  const goto = page.goto.bind(page)
  page.goto = async (...args) => {
    const res = await goto(...args)
    await page.waitForFunction(() => !!document.querySelector('.skip-link') && !!document.querySelector('#main h1'))
    return res
  }
  return page
}

const heroState = (page) => page.evaluate(() => {
  const video = document.querySelector('.viewfinder video')
  const embed = document.querySelector('.viewfinder iframe')
  const figure = document.querySelector('.viewfinder')
  const tc = document.querySelector('.vf-tc')?.textContent ?? '00:00:00:00'
  const [hours = 0, minutes = 0, seconds = 0, frames = 0] = tc.split(':').map(Number)
  const rect = embed?.getBoundingClientRect()
  return {
    embed: !!embed,
    playing: video ? !video.paused : figure?.dataset.rolling === 'true',
    t: video ? video.currentTime : hours * 3600 + minutes * 60 + seconds + frames / 24,
    w: video ? video.videoWidth : rect?.width ?? 0,
    h: video ? video.videoHeight : rect?.height ?? 0,
    src: video?.currentSrc ?? embed?.src ?? '',
    rec: document.querySelector('.vf-rec')?.textContent ?? '',
    label: video?.getAttribute('aria-label') ?? embed?.getAttribute('title'),
  }
})

// Hero: the labelled showreel still plays and pauses off screen.
let p = await newPage(1280, 800, { reducedMotion: 'no-preference' })
await p.goto(BASE + '/', { waitUntil: 'load' })
await p.waitForTimeout(1800)
const vf = await heroState(p)
check('hero showreel plays with REC + timecode', vf.playing && (vf.embed || (vf.t > 0.5 && vf.w >= 640)) && /REC\s*00:00:\d\d:\d\d/.test(vf.rec), JSON.stringify(vf))
check('hero is labelled VID-HERO and empty showreel link is hidden', vf.label?.includes('VID-HERO') && (await p.locator('.vf-clip').count()) === 0)
await p.locator('.work-row').first().hover()
await p.waitForTimeout(400)
const firstCover = projectFor(home.workList.slugs[0]).cover.src
check('work hover floats the project cover', await p.evaluate((src) => {
  const f = document.querySelector('.work-float')
  const image = f?.querySelector('.work-float-strip img')
  const url = image && new URL(image.getAttribute('src'), location.origin)
  const optimizedSource = url?.pathname === '/_next/image' ? url.searchParams.get('url') : url?.pathname
  return f?.dataset.on === 'true' && !!image && optimizedSource === src
}, firstCover))
check('hero: no console errors', p.errors.length === 0, p.errors.join(' | '))
await p.close()

p = await newPage(390, 844, { reducedMotion: 'no-preference' })
await p.goto(BASE + '/', { waitUntil: 'load' })
await p.waitForTimeout(1200)
const tall = await heroState(p)
check('phone hero plays its configured media', tall.playing && (tall.embed || tall.t > 0.2), JSON.stringify(tall))
const galleryCount = home.gallery.rows.reduce((total, row) => total + row.length, 0)
check(`both image strips hold all ${galleryCount} image dimensions`, await p.evaluate((count) => {
  const images = [...document.querySelectorAll('.strip img')]
  return images.length === count && images.every((i) => i.getAttribute('width') && i.getAttribute('height'))
}, galleryCount))
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
await p.waitForTimeout(500)
const away = await heroState(p)
await p.evaluate(() => window.scrollTo(0, 0))
await p.waitForTimeout(500)
const back = await heroState(p)
check('hero pauses off screen and resumes on return', !away.playing && back.playing, `${JSON.stringify(away)} -> ${JSON.stringify(back)}`)
check('mobile home has no sideways page overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
await p.close()

// Reels: players mount before the row is reached, then fill the card exactly when it is on screen.
p = await newPage(390, 844, { reducedMotion: 'no-preference' })
await p.goto(BASE + '/', { waitUntil: 'load' })
const reelTop = await p.locator('.reels').evaluate((el) => el.getBoundingClientRect().top + scrollY)
await p.evaluate((top) => window.scrollTo(0, top - innerHeight - 1200), reelTop)
await p.waitForTimeout(700)
check(`all ${reels.length} reel players load ahead of the row`, (await p.locator('.reel-card video, .reel-card iframe[data-embed]').count()) === reels.length)
await p.evaluate(() => document.querySelector('.reels')?.scrollIntoView({ block: 'center' }))
await p.waitForTimeout(1800)
const reelsFit = await p.evaluate(() =>
  [...document.querySelectorAll('.reel-card')].map((card) => {
    const box = card.getBoundingClientRect()
    const layer = card.querySelector('iframe[data-embed], video, .reel-poster')
    const rect = layer?.getBoundingClientRect()
    return {
      ratio: box.width / box.height,
      fills: !!rect && Math.abs(rect.width - box.width) < 1 && Math.abs(rect.height - box.height) < 1,
      inView: box.top >= 0 && box.bottom <= innerHeight,
    }
  }),
)
check('phone reels fill each card with no crop, gap or overflow', reelsFit.length === reels.length && reelsFit.every((r) => Math.abs(r.ratio - 9 / 16) < 0.01 && r.fills && r.inView), JSON.stringify(reelsFit))
check('reels: no console errors', p.errors.length === 0, p.errors.join(' | '))
await p.close()

p = await newPage()
await p.goto(BASE + '/', { waitUntil: 'load' })
const playBtn = p.getByRole('button', { name: 'Play reel' })
check('reduced motion holds the reel with a play button', await playBtn.isVisible())
await playBtn.click()
await p.waitForTimeout(500)
check('play button starts the hero showreel', (await heroState(p)).playing)
await p.close()

// Home content and interaction counts come straight from the replacement spec.
p = await newPage()
await p.goto(BASE + '/', { waitUntil: 'load' })
check(`home lists ${home.workList.slugs.length} projects and ${reels.length} reels`, (await p.locator('.work-row').count()) === home.workList.slugs.length && (await p.locator('.reel-card').count()) === reels.length)
check('reels are non-interactive (no link navigation or View hover cursor)', await p.evaluate(() =>
  [...document.querySelectorAll('.reel-card')].every((card) => card.tagName !== 'A' && !card.hasAttribute('data-cursor')),
))
check('supplied logo appears in the header/footer with matching favicon assets', await p.evaluate((assets) => {
  const visible = (selector) => [...document.querySelectorAll(selector)].find((image) => getComputedStyle(image).display !== 'none')
  const header = visible('.brand .mark')
  const footer = visible('.footer-mark .mark')
  return header?.getAttribute('src') === assets.logo.src && header.naturalWidth === 755 && footer?.getAttribute('src') === assets.logoInk.src &&
    document.querySelector('link[rel="icon"]')?.getAttribute('href') === assets.favicon.src &&
    document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') === assets.appleTouchIcon.src
}, global.assets))
check('home uses the UnCut problem statement', (await p.locator('#problem-title').innerText()).includes(home.problem.lines.join(' ')))
check('client marquee has two duplicated rows', await p.evaluate(([half, total]) => {
  const rows = [...document.querySelectorAll('.clients-row')]
  return rows.length === 2 && rows[0].children.length === half * 2 && rows[1].children.length === (total - half) * 2
}, [halfClients, home.clients.names.length]))
check(`home has ${home.process.steps.length} process cards and ${home.faq.items.length} FAQs`, (await p.locator('.deck > ol > li').count()) === home.process.steps.length && (await p.locator('.faq details').count()) === home.faq.items.length)
check('reel quote is the brand statement', (await p.locator('.reels-quote').textContent()).includes(home.quote.text))
await p.locator('.faq summary').first().click()
check('FAQ answers open', await p.locator('.faq details').first().evaluate((d) => d.open))
const before = await p.evaluate(() => document.documentElement.dataset.theme)
await p.locator('.theme-toggle').click()
const after = await p.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('theme')])
check('theme toggle flips and persists', before !== after[0] && after[0] === after[1], `${before} -> ${after}`)

await p.getByRole('link', { name: labelPattern(global.ctas.allWork) }).click()
await p.waitForURL('**/work')
await filterButton(p, 'ad-film').click()
check(`work filter: Ad films shows ${countFor('ad-film')}`, (await p.locator('.work-card').count()) === countFor('ad-film'))
await filterButton(p, 'social').click()
check(`work filter: Social shows ${countFor('social')}`, (await p.locator('.work-card').count()) === countFor('social'))
await filterButton(p, 'music-video').click()
check(`work filter: Music video shows ${countFor('music-video')}`, (await p.locator('.work-card').count()) === countFor('music-video'))
await filterButton(p, 'all').click()
check(`work filter: All shows ${projects.length} and old credits block is gone`, (await p.locator('.work-card').count()) === projects.length && (await p.locator('.credits').count()) === 0)
const firstProject = projects[0]
await p.locator('.work-card a').first().click()
await p.waitForURL(`**/work/${firstProject.slug}`)
await p.locator('.case-video video[controls], .case-video iframe[data-embed]').waitFor()
check('case study has title, metadata, controlled film and next project', await p.evaluate((title) =>
  document.querySelector('h1')?.textContent === title &&
  document.querySelectorAll('.case-meta dt').length === 3 &&
  !!document.querySelector('.case-video video[controls], .case-video iframe[data-embed]') &&
  !!document.querySelector('.case-next a[href^="/work/"]'),
  firstProject.headline ?? firstProject.title,
))
const somans = projectFor('somans')
await p.goto(BASE + `/work/${somans.slug}`, { waitUntil: 'load' })
check('case-specific headline and body render', (await p.locator('h1').textContent()) === somans.headline && (await p.locator('.case-story').textContent()).includes(somans.body[0].slice(0, 20)))
check('home + work: no console errors', p.errors.length === 0, p.errors.join(' | '))
await p.close()

// Case films on a phone fit their real orientation: portrait reels stay tall, wide films stay whole.
p = await newPage(390, 844)
const videoFit = []
for (const project of projects) {
  await p.goto(BASE + `/work/${project.slug}`, { waitUntil: 'load' })
  const expected = ratioValue(project.video.ratio)
  videoFit.push(await p.evaluate((ratio) => {
    const figure = document.querySelector('.case-video')
    const box = figure.getBoundingClientRect()
    const media = figure.querySelector('iframe[data-embed], video')?.getBoundingClientRect()
    const orientation = ratio < 0.9 ? 'portrait' : ratio <= 1.1 ? 'square' : 'landscape'
    return {
      ratio: box.width / box.height,
      expected: ratio,
      orientation: figure.dataset.orientation,
      expectedOrientation: orientation,
      fitsScreen: box.height <= innerHeight * 0.8 + 1,
      fills: !!media && Math.abs(media.width - box.width) < 1 && Math.abs(media.height - box.height) < 1,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }
  }, expected))
}
check('phone case players fit each film\'s orientation and aspect ratio', videoFit.every((v) => Math.abs(v.ratio - v.expected) / v.expected < 0.01 && v.orientation === v.expectedOrientation && v.fitsScreen && v.fills && !v.overflow), JSON.stringify(videoFit))
check('work mobile: no console errors', p.errors.length === 0, p.errors.join(' | '))
await p.close()

// About and service content.
p = await newPage()
await p.goto(BASE + '/about', { waitUntil: 'load' })
check(`About has ${about.why.items.length} reasons, ${about.credits.groups.length} credit groups and ${about.counters.length} counters`, await p.evaluate(([why, groups, counters]) =>
  document.querySelectorAll('.xp > li').length === why && document.querySelectorAll('.credit-group').length === groups && document.querySelectorAll('.about-stats > div').length === counters,
  [about.why.items.length, about.credits.groups.length, about.counters.length],
))
const expectedStats = about.counters.map((counter) => statValue(counter.source)).join(',')
check('About counts and tools match the data', await p.evaluate(([stats, tools]) =>
  [...document.querySelectorAll('.about-stats dd')].map((el) => el.textContent).join(',') === stats && document.querySelectorAll('.tools > div').length === tools,
  [expectedStats, about.tools.groups.length],
))
check('missing company deck and old education/awards are hidden', (await p.getByRole('link', { name: /company deck/ }).count()) === 0 && !(await p.locator('body').innerText()).includes('Education') && !(await p.locator('body').innerText()).includes('Awards'))
await p.goto(BASE + '/services', { waitUntil: 'load' })
check(`Services has ${home.process.steps.length} steps, ${services.packages.items.length} packages and ${services.marketing.blocks.length} marketing blocks`, await p.evaluate(([steps, packages, blocks]) =>
  document.querySelectorAll('.process > li').length === steps && document.querySelectorAll('.package-grid > li').length === packages && document.querySelectorAll('.care-grid > .care').length === blocks,
  [home.process.steps.length, services.packages.items.length, services.marketing.blocks.length],
))
check('packages are quoted, not priced', (await p.locator('.package-grid').innerText()).includes(services.packages.priceLine) && !(await p.locator('.package-grid').innerText()).includes('From $'))
const featuredPackage = services.packages.items.find((item) => item.featured)
await p.getByRole('link', { name: `${services.packages.ctaPrefix} ${featuredPackage.name}` }).click()
await p.waitForURL('**/contact?**')
await p.waitForTimeout(250)
check('package flow preselects the package service and names the package', (await p.locator('select[name=service]').inputValue()) === featuredPackage.service && (await p.locator('textarea[name=message]').inputValue()).includes(featuredPackage.name))
const adFilms = services.subPages.video
await p.goto(BASE + '/services/video', { waitUntil: 'load' })
check('Ad Films page includes theatrical copy', (await p.locator('h1').textContent()) === adFilms.title && (await p.locator('.page-head').textContent()).includes('Theatrical Ads'))
await p.goto(BASE + '/services/music-videos', { waitUntil: 'load' })
check('Films & Music page includes in-house copy', (await p.locator('.lead').innerText()).includes('All written, shot and edited in-house.'))
await p.goto(BASE + '/services/marketing', { waitUntil: 'load' })
check(`Marketing sub-page shows ${services.marketing.blocks.length} marketing blocks`, (await p.locator('.care-grid > .care').count()) === services.marketing.blocks.length)
check('About + services: no console errors', p.errors.length === 0, p.errors.join(' | '))
await p.close()

// Booking remains useful without an empty calendar embed.
p = await newPage()
await p.goto(BASE + '/', { waitUntil: 'load' })
await p.locator('.site-header').getByRole('link', { name: global.ctas.bookCall }).first().click()
await p.waitForURL('**/book')
await p.getByRole('heading', { name: book.page.title }).waitFor()
check('Book page hides the missing calendar', (await p.locator('h1').textContent()) === book.page.title && (book.page.embedUrl ? await p.locator('iframe.cal-frame').count() === 1 : await p.locator('iframe.cal-frame').count() === 0))
await p.getByRole('link', { name: book.page.fallbackLink }).click()
await p.waitForURL('**/contact?call=1')
await p.waitForTimeout(250)
check('Book fallback prefills the call request', (await p.locator('textarea[name=message]').inputValue()).includes('30-minute call'))
await p.close()

p = await newPage()
await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
await p.goto(BASE + '/contact', { waitUntil: 'load' })
await p.locator('.contact .copy-email').click()
await p.waitForTimeout(150)
const clip = await p.evaluate(() => navigator.clipboard.readText())
check('contact copies the configured email', clip === global.site.email, clip)
check('contact shows every phone number and service option', (await p.locator('.contact-facts a[href^="tel:"]').count()) === global.phones.length && (await p.locator('select[name=service] option').count()) === contact.options.length + 1)
await p.fill('input[name=name]', 'Test Person')
await p.fill('input[name=email]', 'test@example.com')
await p.fill('textarea[name=message]', 'Testing the UnCut contact form end to end.')
await p.selectOption('select[name=service]', contact.options[0])
await p.getByRole('button', { name: contact.form.send }).click()
await p.locator('.form-done, .form-error').first().waitFor({ timeout: 15000 })
const err = (await p.locator('.form-error').count()) ? await p.locator('.form-error').innerText() : ''
check('contact form submits through the Worker', await p.locator('.form-done').isVisible(), err)
await p.close()

// Mobile navigation and long project headlines do not introduce page overflow.
p = await newPage(390, 844)
await p.goto(BASE + '/', { waitUntil: 'load' })
const servicesNav = global.nav.find((item) => item.to === '/services')
const navLink = p.locator('#main-nav').getByRole('link', { name: servicesNav.label })
check('mobile nav starts hidden', !(await navLink.isVisible()))
await p.getByRole('button', { name: global.labels.openMenu }).click()
await p.waitForTimeout(250)
check('mobile menu opens', await navLink.isVisible())
await p.keyboard.press('Escape')
await p.waitForTimeout(500)
check('Escape closes the mobile menu', !(await navLink.isVisible()))
const longCase = projectFor('ckrown')
await p.goto(BASE + `/work/${longCase.slug}`, { waitUntil: 'load' })
check('long mobile case headline has no sideways page overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
await p.close()

// Every prerendered page hydrates cleanly. Removed legacy sections return the designed 404.
p = await newPage()
const sitemap = await (await fetch(BASE + '/sitemap.xml')).text()
const paths = [...sitemap.matchAll(new RegExp(`<loc>${escapeRegExp(global.site.url)}([^<]*)</loc>`, 'g'))].map((m) => m[1])
const bad = []
for (const path of paths) {
  p.errors = []
  const res = await p.goto(BASE + path, { waitUntil: 'load' })
  const h1 = await p.locator('h1').count()
  const seo = await p.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    description: document.querySelector('meta[name="description"]')?.content,
    ogUrl: document.querySelector('meta[property="og:url"]')?.content,
    robots: document.querySelector('meta[name="robots"]')?.content,
  }))
  const canonical = new URL(path, global.site.url).href
  const matchingOgUrl = seo.ogUrl && new URL(seo.ogUrl).href === canonical
  if (res.status() !== 200 || h1 !== 1 || seo.canonical !== canonical || !matchingOgUrl || !seo.description || seo.robots?.includes('noindex') || p.errors.length) {
    bad.push(`${path} status=${res.status()} h1=${h1} seo=${JSON.stringify(seo)} ${p.errors.join(' | ')}`)
  }
}
check(`all ${paths.length} sitemap pages: 200, one h1, no errors`, paths.length === sitemapCount && bad.length === 0, bad.join('\n      '))
for (const path of ['/blog', '/voice-tags', '/privacy-policy', '/terms-of-service']) {
  const res = await p.goto(BASE + path, { waitUntil: 'load' })
  check(`${path} is removed`, res.status() === 404 && (await p.locator('h1').count()) === 1)
}
const nf = await p.goto(BASE + '/no-such-page', { waitUntil: 'load' })
check('unknown URL gets the designed noindex 404 without a canonical', nf.status() === 404 && (await p.locator('h1').textContent()) === global.notFound.title && await p.evaluate(() =>
  document.querySelector('meta[name="robots"]')?.content.includes('noindex') && !document.querySelector('link[rel="canonical"]'),
))
await p.close()

const redirect = await fetch(BASE + '/services/websites', { redirect: 'manual' })
const redirectTarget = new URL(redirect.headers.get('location') || '', BASE)
check('old Websites service redirects to Marketing on the same host', redirect.status === 301 && redirectTarget.pathname === '/services/marketing' && redirectTarget.origin === new URL(BASE).origin)
const legacy = await fetch(BASE + '/work.html', { redirect: 'manual' })
check('legacy .html URLs redirect to clean paths', [301, 308].includes(legacy.status) && new URL(legacy.headers.get('location') || '', BASE).pathname === '/work')

const range = await fetch(BASE + '/assets/home/VID-R1.mp4', { headers: { range: 'bytes=0-99' } })
const rangeBody = await range.arrayBuffer()
check('local video answers byte ranges for iOS and seeking', range.status === 206 && rangeBody.byteLength === 100 && /^bytes 0-99\//.test(range.headers.get('content-range') || ''), `${range.status} ${range.headers.get('content-range')}`)

const post = (body, headers = {}) =>
  fetch(BASE + '/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: BASE, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
let r = await post({ name: 'x', email: 'bad', message: 'long enough message' })
check('API: bad email gets 422', r.status === 422, String(r.status))
r = await post({ name: 'x', email: 'a@b.co', message: 'long enough message' }, { origin: 'https://evil.example' })
check('API: cross-site Origin gets 403', r.status === 403, String(r.status))
r = await post({ name: 'x', email: 'a@b.co', message: 'long enough message', website: 'spam' })
check('API: honeypot gets 200 and is dropped', r.status === 200, String(r.status))
r = await post('{not json')
check('API: malformed JSON gets 400', r.status === 400, String(r.status))
r = await fetch(BASE + '/api/contact')
check('API: GET gets 405', r.status === 405, String(r.status))
r = await fetch(BASE + '/api/nope')
check('API: unknown route gets JSON 404', r.status === 404 && (r.headers.get('content-type') || '').includes('json'), String(r.status))

await browser.close()
console.log(results.join('\n'))
const passed = results.filter((x) => x.startsWith('PASS')).length
console.log(`\n${passed}/${results.length} passed`)
process.exit(passed === results.length ? 0 : 1)
