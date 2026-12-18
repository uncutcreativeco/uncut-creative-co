// Shared shapes for the JSON content files in this folder.
// The JSON is the source of truth; these types keep components honest.

export type ImageMedia = {
  /** A local `/assets/...` path or a full `https://` image URL. */
  src: string
  alt: string
  /** Optional CSS aspect-ratio such as "16/9". Used for empty placeholders. */
  ratio?: string
}

export type VideoMedia = ImageMedia & {
  /** A local file, direct `https://` video URL, or YouTube/Vimeo page URL. */
  src: string
  /** Optional local/hosted image. YouTube otherwise supplies its thumbnail; other videos get a placeholder. */
  poster?: string
  /** Optional WebM alternative for the same film. */
  webm?: string
}

export type PageMeta = {
  title: string
  description: string
  /** Share image: a local path such as /assets/global/IMG-OG.png or a full https:// image URL. */
  image: string
}

export type LinkItem = { label: string; to: string }
export type ExternalLink = { label: string; href: string }
export type NavItem = { to: string; label: string }

export type Category = 'ad-film' | 'social' | 'music-video'

export type Reel = {
  id: string
  title: string
  video: VideoMedia
}

export type ReelsData = {
  reels: Reel[]
}

export type Project = {
  slug: string
  title: string
  headline?: string
  client: string
  role: string
  summary: string
  body: string[]
  category: Category
  kind: string
  details: string[]
  cover: ImageMedia
  video: VideoMedia
  preview: VideoMedia
  links: ExternalLink[]
}

export type GlobalData = {
  site: {
    name: string
    shortName: string
    url: string
    email: string
    location: string
    footerLocation: string
    description: string
  }
  theme: { color: string; background: string }
  assets: {
    logo: ImageMedia
    logoInk: ImageMedia
    favicon: ImageMedia
    appleTouchIcon: ImageMedia
    shareImage: ImageMedia & { width: number; height: number }
  }
  phones: { label: string; href: string }[]
  nav: NavItem[]
  menu: NavItem[]
  ctas: {
    bookCall: string
    allWork: string
    allServices: string
    sendMessage: string
    allProjects: string
  }
  labels: {
    skipLink: string
    brandAria: string
    mainNavAria: string
    sideMenuAria: string
    navigation: string
    menu: string
    openMenu: string
    closeMenu: string
    themeToggle: string
    socials: string
    more: string
    version: string
    location: string
    phone: string
    socialNavAria: string
    siteNavAria: string
    copy: { copied: string; emailUs: string }
    cursor: { view: string; next: string }
    motion: { aria: string; note: string; on: string; off: string }
  }
  footer: {
    headline: string[]
    version: string
    moreLinks: LinkItem[]
    legalLinks: LinkItem[]
  }
  socials: ExternalLink[]
  curtain: { greetings: string[]; labels: Record<string, string> }
  notFound: {
    kicker: string
    title: string
    body: string
    home: string
    work: string
    aria: string
    meta: PageMeta
  }
  seo: {
    knowsAbout: string[]
    address: { locality: string; region: string; country: string }
    areaServed: string[]
    sameAs: string[]
  }
  manifest: { name: string; shortName: string; display: string }
  robots: { disallow: string[] }
}

export type HomeData = {
  meta: PageMeta
  hero: {
    video: { desktop: VideoMedia; tall: VideoMedia; hd: VideoMedia }
    location: { prefix: string; lines: string[] }
    roleLines: string[]
    marquee: string
    hiddenTitle: string
    showreel: { url: string; label: string }
    labels: { rec: string; standby: string; play: string; pause: string; playToggle: string }
  }
  problem: {
    eyebrow: string
    lines: string[]
    pains: string[]
    answer: string
  }
  clients: { label: string; names: string[] }
  workList: { label: string; slugs: string[] }
  reels: { label: string }
  quote: { text: string; attribution: string }
  gallery: { rows: ImageMedia[][] }
  services: { label: string; items: { title: string; line: string }[]; link: LinkItem }
  process: { label: string; steps: { title: string; body: string; image: ImageMedia }[] }
  faq: { label: string; items: { q: string; a: string }[] }
}

export type ServiceSubPage = {
  meta: PageMeta
  navLabel: string
  label: string
  title: string
  lead: string
  categories: Category[]
  ask: { label: string; service: string }
  marketing?: boolean
  location: string
  workSrTitle: string
  howLabel: string
  schemaName: string
}

export type ServicesData = {
  meta: PageMeta
  page: {
    eyebrow: string
    title: string
    lead: string
    tabs: LinkItem[]
    navAria: string
  }
  coreServices: string[]
  packages: {
    aria: string
    howAria: string
    processAria: string
    priceLine: string
    featuredBadge: string
    ctaPrefix: string
    items: {
      id: string
      name: string
      tagline: string
      includes: string[]
      service: string
      featured?: boolean
    }[]
  }
  artist: { before: string; linkLabel: string; to: string }
  marketing: { heading: string; blocks: { name: string; tagline: string }[] }
  promoNote: string
  subPages: Record<string, ServiceSubPage>
}

export type AboutCounterSource = 'clients' | 'projects' | 'coreServices' | 'languages'

export type AboutData = {
  meta: PageMeta
  page: {
    eyebrow: string
    title: string
    intro: string
    deck: { url: string; label: string }
  }
  counters: { label: string; source: AboutCounterSource }[]
  why: { title: string; items: { title: string; body: string }[] }
  credits: {
    eyebrow: string
    title: string
    groups: { title: string; category: Category }[]
  }
  tools: { title: string; groups: { area: string; items: string[] }[] }
  languages: string[]
}

export type WorkData = {
  meta: PageMeta
  page: { eyebrow: string; title: string; srTitle: string }
  filterAria: string
  filters: { id: 'all' | Category; label: string }[]
  casePage: {
    meta: { role: string; client: string; details: string }
    next: string
    allWork: string
    workAria: string
    nextAria: string
    bookAria: string
    bookText: string
    videoPlaceholder: string
    related: Record<Category, LinkItem>
  }
}

export type ContactData = {
  meta: PageMeta
  page: {
    eyebrow: string
    title: string
    lead: { before: string; linkLabel: string; to: string; after: string }
    formOr: string
  }
  facts: { basedIn: string; phone: string; elsewhere: string }
  form: {
    name: string
    email: string
    service: string
    message: string
    website: string
    servicePlaceholder: string
    messagePlaceholder: string
    send: string
    sending: string
    note: string
    successTitle: string
    successBody: string
    sendAnother: string
    fallbackError: string
    offlineError: string
    errorHelp: string
    pipelineMessage: string
  }
  options: string[]
  messages: { package: string; call: string }
  api: {
    errors: {
      method: string
      forbidden: string
      contentType: string
      bodyTooLong: string
      badJson: string
      name: string
      email: string
      message: string
      tooLong: string
      sendJson: string
      delivery: string
      notFound: string
    }
    email: {
      subject: string
      general: string
      fromName: string
      fields: { name: string; email: string; phone: string; service: string; budget: string }
      empty: string
      footer: string
    }
  }
}

export type BookData = {
  meta: PageMeta
  page: {
    eyebrow: string
    title: string
    embedUrl: string
    iframeTitle: string
    fallbackBefore: string
    fallbackLink: string
    fallbackTo: string
    fallbackAfter: string
  }
}

export type LegalPage = { title: string; body: string[] }
export type LegalData = { privacy: LegalPage; terms: LegalPage }

export type ProjectsData = { projects: Project[] }
