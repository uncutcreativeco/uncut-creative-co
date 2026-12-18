'use client'

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { bookCall, global, site, socials } from '@/data'
import { CopyEmail } from './CopyEmail'
import { Cursor } from './Cursor'
import { Curtain } from './Curtain'
import { FloatingMenu } from './FloatingMenu'
import { Mark } from './Mark'
import { Orb } from './Orb'
import { reducedMotion } from '@/motion'

declare global {
  interface Window {
    lenis?: Lenis
  }
}

/** Smooth, slightly weighted scrolling (Lenis). Native scrolling for reduced motion. */
function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return
    // autoToggle pauses smoothing while the page is overflow: hidden; nested scrollers (menus, embeds) keep native scroll.
    const lenis = new Lenis({ lerp: 0.1, autoToggle: true, allowNestedScroll: true })
    window.lenis = lenis
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      delete window.lenis
    }
  }, [])
}

/** The device asks for less motion, so the effects are off: say so once and offer to turn them on here (same as ?motion=on). */
function MotionNote() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    let saved: string | null = null
    try {
      saved = localStorage.getItem('motion')
    } catch {
      /* storage blocked: nothing to remember a choice with, so don't ask */
      return
    }
    if (saved || !matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setShown(true)
    // A first-screen note: once the visitor scrolls on, it gets out of the way (it comes back next visit until they choose).
    const onScroll = () => scrollY > 400 && setShown(false)
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  const choose = (motion: 'on' | 'off') => {
    try {
      localStorage.setItem('motion', motion)
    } catch {
      /* private mode: the choice just won't persist */
    }
    // The effects set themselves up on load, so turning them on is a reload with html.motion-on (app/layout.tsx).
    if (motion === 'on') location.reload()
    else setShown(false)
  }
  if (!shown) return null
  return (
    <aside className="motion-note" aria-label={global.labels.motion.aria}>
      <p>{global.labels.motion.note}</p>
      <button type="button" className="btn btn-sm" onClick={() => choose('on')}>
        {global.labels.motion.on}
      </button>
      <button type="button" className="motion-note-x" onClick={() => choose('off')} aria-label={global.labels.motion.off}>
        ×
      </button>
    </aside>
  )
}

/** The page's bottom edge bows over the footer and flattens as the footer scrolls in. */
function FooterCurve() {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  // Same colour as the page's last section, so the bow reads as the page itself.
  useEffect(() => {
    const last = document.querySelector('main')?.lastElementChild
    const bg = last ? getComputedStyle(last).backgroundColor : ''
    ref.current?.style.setProperty('--curve-bg', bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : 'var(--bg)')
  }, [pathname])
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    let active = false
    let raf = 0
    const update = () => {
      const p = Math.min(1, Math.max(0, (innerHeight - el.getBoundingClientRect().top) / innerHeight))
      el.style.setProperty('--curve', String(1 - p))
    }
    const onScroll = () => {
      if (!active) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting
        if (active) update()
      },
      { rootMargin: '120px 0px' },
    )
    io.observe(el)
    update()
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
    }
  }, [])
  return (
    <div ref={ref} className="footer-curve" aria-hidden="true">
      <div />
    </div>
  )
}

const { labels } = global

function ThemeToggle() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* private mode: the choice just won't persist */
    }
    window.dispatchEvent(new Event('themechange'))
  }
  // Both icons render; CSS shows the one for the current theme, so server and client markup match.
  return (
    <button className="icon-btn theme-toggle" type="button" onClick={toggle} aria-label={labels.themeToggle} data-magnetic="0.4">
      <svg className="icon-sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
      </svg>
      <svg className="icon-moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
    </button>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  // On the home page the header floats over the showreel until you scroll past it.
  const [overHero, setOverHero] = useState(pathname === '/')
  useEffect(() => setOpen(false), [pathname])
  // Keep keyboard focus out of background content (especially autoplay iframes) while the phone menu is open.
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('#main')
    if (!open) {
      main?.removeAttribute('inert')
      return
    }
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    main?.setAttribute('inert', '')
    const focusFrame = requestAnimationFrame(() => document.querySelector<HTMLElement>('#main-nav a')?.focus())
    return () => {
      cancelAnimationFrame(focusFrame)
      main?.removeAttribute('inert')
    }
  }, [open])
  useEffect(() => {
    if (pathname !== '/') return setOverHero(false)
    const onScroll = () => setOverHero(scrollY < innerHeight - 120)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      document.querySelector<HTMLElement>('.menu-btn')?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="site-header" data-open={open} data-over-hero={overHero}>
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label={labels.brandAria.replace('{name}', site.name)}>
          <Mark size={34} />
          <span>{site.shortName}</span>
        </Link>
        <nav className="main-nav" id="main-nav" aria-label={labels.mainNavAria}>
          {global.nav.map((n) => {
            const active = pathname === n.to || pathname.startsWith(`${n.to}/`)
            return (
              <Link key={n.to} href={n.to} className={active && !n.to.includes('#') ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
                {n.label}
              </Link>
            )
          })}
          <Link href={bookCall} className="btn btn-sm" data-magnetic="0.25">
            {global.ctas.bookCall}
          </Link>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <button
            className="icon-btn menu-btn"
            data-magnetic="0.4"
            type="button"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? labels.closeMenu : labels.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-cta">
        <h2 className="footer-title">
          <span className="footer-lead">
            <span className="footer-mark" aria-hidden="true">
              <Mark />
            </span>
            {global.footer.headline[0]}
          </span>
          {global.footer.headline.slice(1).map((line) => (
            <Fragment key={line}>
              <br />
              {line}
            </Fragment>
          ))}
        </h2>
        <div className="footer-rule">
          <Orb to={bookCall} size="lg">
            {global.ctas.bookCall}
          </Orb>
        </div>
        <CopyEmail className="pill-link" />
      </div>
      <div className="wrap footer-meta">
        <dl>
          <div>
            <dt>{labels.version}</dt>
            <dd>{global.footer.version}</dd>
          </div>
          <div>
            <dt>{labels.location}</dt>
            <dd>{site.footerLocation}</dd>
            <dt>{labels.phone}</dt>
            {site.phones.map((phone) => (
              <dd key={phone.href}>
                <a href={phone.href}>{phone.label}</a>
              </dd>
            ))}
          </div>
        </dl>
        {socials.length > 0 && (
          <nav aria-label={labels.socialNavAria}>
            <p className="label">{labels.socials}</p>
            <ul>
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-label={labels.siteNavAria}>
          <p className="label">{labels.more}</p>
          <ul>
            {[...global.footer.moreLinks, ...global.footer.legalLinks].map((link) => (
              <li key={link.to}>
                <Link href={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}

/** Fades [data-reveal] elements in as they scroll into view. No-op for reduced motion (CSS keeps them visible). */
function useReveal(key: string) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [key])
}

/** Floating overlay scrollbar thumb: hides the native track/arrows while keeping a draggable thumb on desktop. */
function ScrollThumb() {
  const thumb = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const el = thumb.current
    if (!el || !matchMedia('(pointer: fine)').matches) return
    const pad = 6
    let raf = 0
    let idle = 0
    let dragging = false
    let grabOffset = 0
    let thumbH = 48
    let trackSpan = 0
    let maxScroll = 0

    const sync = () => {
      const vh = innerHeight
      const sh = document.documentElement.scrollHeight
      maxScroll = sh - vh
      if (maxScroll <= 1) {
        el.dataset.active = 'false'
        return
      }
      const track = Math.max(40, vh - pad * 2)
      thumbH = Math.max(36, Math.min(track * 0.6, (vh / sh) * track))
      trackSpan = Math.max(1, track - thumbH)
      const y = (Math.min(maxScroll, Math.max(0, scrollY)) / maxScroll) * trackSpan
      el.dataset.active = 'true'
      el.style.height = `${thumbH}px`
      el.style.transform = `translate3d(0, ${y}px, 0)`
    }

    const schedule = (scrolling = false) => {
      if (scrolling) {
        el.dataset.scrolling = 'true'
        clearTimeout(idle)
        idle = window.setTimeout(() => {
          el.dataset.scrolling = 'false'
        }, 700)
      }
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(sync)
    }

    const onScroll = () => schedule(true)
    const onResize = () => schedule(false)

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || maxScroll <= 1) return
      e.preventDefault()
      dragging = true
      grabOffset = e.clientY - el.getBoundingClientRect().top
      el.dataset.dragging = 'true'
      el.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging || maxScroll <= 1) return
      const ratio = Math.min(1, Math.max(0, (e.clientY - pad - grabOffset) / trackSpan))
      const target = ratio * maxScroll
      if (window.lenis) window.lenis.scrollTo(target, { immediate: true, force: true })
      else window.scrollTo(0, target)
    }
    const onUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      el.dataset.dragging = 'false'
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    }

    const ro = new ResizeObserver(() => schedule(false))
    ro.observe(document.documentElement)
    sync()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize, { passive: true })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(idle)
      ro.disconnect()
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [pathname])

  return <div ref={thumb} className="scroll-thumb" data-cursor="hide" aria-hidden="true" />
}

/** Handles hash navigation and scroll restoration without mutating route metadata. */
function NavigationEffects() {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    let frame = 0
    const scroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const hash = window.location.hash
        if (pathname === '/' && hash === '#packages') {
          router.replace('/services')
          return
        }
        const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
        const lenis = window.lenis
        if (target) lenis ? lenis.scrollTo(target, { offset: -24 }) : target.scrollIntoView({ behavior: 'auto' })
        else if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
        else window.scrollTo(0, 0)
      })
    }
    scroll()
    window.addEventListener('hashchange', scroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', scroll)
    }
  }, [pathname, router])

  return null
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  useReveal(pathname)
  useSmoothScroll()
  return (
    <>
      <a className="skip-link" href="#main">
        {labels.skipLink}
      </a>
      <NavigationEffects />
      <Curtain />
      <Header />
      <FloatingMenu />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <FooterCurve />
      <Footer />
      <MotionNote />
      <ScrollThumb />
      <Cursor />
    </>
  )
}
