'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { global, site, socials } from '@/data'

const { labels } = global

/** Once the header has scrolled away, a round button stays top-right and opens the menu as a side panel. */
export function FloatingMenu() {
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setShown(scrollY > 240)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    // The panel covers the page: hold it still and keep Tab inside the menu until it closes (Lenis pauses on overflow).
    const behind = document.querySelectorAll<HTMLElement>('#main, .site-header, .site-footer')
    document.documentElement.style.overflow = 'hidden'
    behind.forEach((el) => (el.inert = true))
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      btn.current?.focus()
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      behind.forEach((el) => (el.inert = false))
    }
  }, [open])

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="float-menu-btn"
        data-magnetic
        data-shown={shown || open}
        inert={!(shown || open)}
        data-open={open}
        aria-expanded={open}
        aria-controls="side-menu"
        aria-label={open ? labels.closeMenu : labels.menu}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
      <div className="side-menu-scrim" data-open={open} onClick={() => setOpen(false)} />
      <nav id="side-menu" className="side-menu" data-open={open} aria-label={labels.sideMenuAria} aria-hidden={!open} inert={!open}>
        <p className="label">{labels.navigation}</p>
        <ul>
          {global.menu.map((l, i) => (
            <li key={l.label} style={{ '--i': i } as CSSProperties}>
              <Link href={l.to} aria-current={pathname === l.to ? 'page' : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="side-menu-foot">
          {socials.length > 0 && (
            <>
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
            </>
          )}
          <a className="side-menu-mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
      </nav>
    </>
  )
}
