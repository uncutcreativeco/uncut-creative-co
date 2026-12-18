'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { ContentImage } from '@/components/ContentImage'
import type { ImageMedia } from '@/data/types'
import { resolveImage, sizeOf } from '@/data/media'
import { reducedMotion } from '@/motion'

const clamp = (lo: number, hi: number, v: number) => Math.max(lo, Math.min(hi, v))

/** Keeps a CSS variable on the element in step with scrolling: `value` gets its box and the viewport height. Off for reduced motion. */
export function useScrollVar<T extends HTMLElement>(ref: RefObject<T | null>, name: string, value: (r: DOMRect, vh: number) => number) {
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    let raf = 0
    let active = true
    const update = () => el.style.setProperty(name, value(el.getBoundingClientRect(), innerHeight).toFixed(4))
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
      { rootMargin: '250px 0px' },
    )
    io.observe(el)
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll, { passive: true })
    return () => {
      io.disconnect()
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
    // `value` is a fixed formula per caller; re-subscribing on each render would only churn listeners.
  }, [ref, name])
}

/** Sets --slide on the element: -1 as it enters the bottom of the screen, +1 as it leaves the top. */
export const useSlide = <T extends HTMLElement>(ref: RefObject<T | null>) =>
  useScrollVar(ref, '--slide', (r, vh) => clamp(-1, 1, (vh / 2 - (r.top + r.height / 2)) / vh))

/** --cover on a pinned hero's stage: 0 at the top of the page, 1 once the next section has slid fully over it. */
export const useCover = <T extends HTMLElement>(ref: RefObject<T | null>) =>
  useScrollVar(ref, '--cover', (r, vh) => clamp(0, 1, -r.top / Math.min(vh, 1100)))

/** --p for scroll-lit text: 0 while the element's top is low on screen, 1 once it has risen to 30% of the screen. */
export const useLit = <T extends HTMLElement>(ref: RefObject<T | null>) =>
  useScrollVar(ref, '--p', (r, vh) => clamp(0, 1, (vh * 0.88 - r.top) / (vh * 0.58)))

/** Two rows of stills that slide in opposite directions as the section scrolls past. Decorative. */
export function Strip({ rows }: { rows: ImageMedia[][] }) {
  const ref = useRef<HTMLDivElement>(null)
  useSlide(ref)
  return (
    <div ref={ref} className="strip" aria-hidden="true">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="strip-row">
          {row.map((image, i) => {
            const fallback = { label: image.alt || 'IMAGE', width: rowIndex === 0 ? 900 : 1000, height: rowIndex === 0 ? 1200 : 1000 }
            const resolved = resolveImage(image, fallback)
            // the size holds each still's width before it loads, so the row doesn't jump sideways
            const [w, h] = sizeOf(resolved.src) ?? [fallback.width, fallback.height]
            return <ContentImage key={`${resolved.src}-${i}`} src={resolved.src} width={w} height={h} sizes="(max-width: 760px) 45vw, 360px" alt={resolved.alt} loading="lazy" decoding="async" fetchPriority="low" />
          })}
        </div>
      ))}
    </div>
  )
}

/** Client names in two big rows that slide against each other on scroll: who we've worked for, at a glance. */
export function Clients({ names, label }: { names: string[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useSlide(ref)
  const half = Math.ceil(names.length / 2)
  const rows = [names.slice(0, half), names.slice(half)]
  return (
    <section ref={ref} className="clients" aria-labelledby="clients-title">
      <h2 id="clients-title" className="label wrap">
        {label}
      </h2>
      <p className="sr-only">{names.join(', ')}</p>
      {rows.map((row, i) => (
        <div key={i} className="clients-row" aria-hidden="true">
          {[...row, ...row].map((n, k) => (
            <span key={k}>
              {n}
              <i>◆</i>
            </span>
          ))}
        </div>
      ))}
    </section>
  )
}
