'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { ContentImage } from '@/components/ContentImage'
import { Hero } from '@/components/Hero'
import { Orb } from '@/components/Orb'
import { Clients, Strip, useCover, useLit } from '@/components/Strip'
import { Video } from '@/components/Video'
import { WorkList } from '@/components/WorkList'
import { bookCall, global, home, homeProjects, reelProjects } from '@/data'
import type { Project } from '@/data/types'
import { controlEmbed, parseRatio, resolveImage, resolveVideo } from '@/data/media'
import { reducedMotion } from '@/motion'

const stripRows = home.gallery.rows
const n = (i: number) => String(i + 1).padStart(2, '0')
const vars = (v: Record<string, number>) => v as CSSProperties

/** Each word lights up in turn as the heading rises up the screen (--p from useLit, --i per word). */
function LitWords({ text }: { text: string }) {
  const words = text.split(' ')
  return words.map((w, i) => (
    <span key={i} className="w" style={vars({ '--i': i })}>
      {w}{' '}
    </span>
  ))
}

/** A row of vertical promos that play only while on screen; reduced motion keeps their first frame. */
function Reels({ items }: { items: Project[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [warm, setWarm] = useState(false)
  // Mount the players before the row is reached so Vimeo has time to paint a first frame; until then the posters show.
  useEffect(() => {
    const row = ref.current
    if (!row || reducedMotion()) return
    const prewarm = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWarm(true)
          prewarm.disconnect()
        }
      },
      { rootMargin: '2500px 0px' },
    )
    prewarm.observe(row)
    // Fallback for jump links or very tall screens: start the players shortly after the hero has settled.
    const timer = setTimeout(() => setWarm(true), 2500)
    return () => {
      prewarm.disconnect()
      clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const row = ref.current
    if (!warm || !row || reducedMotion()) return
    const media = [...row.querySelectorAll<HTMLVideoElement | HTMLIFrameElement>('video, iframe[data-embed]')]
    if (!media.length) return
    // Embeds drop a play/pause sent before their player boots, so remember the wanted state and repeat it on load
    // and on Vimeo's ready event. That way a reel starts the moment it is reached, not one visit later.
    const wanted = new WeakMap<Element, 'play' | 'pause'>()
    const apply = (node: HTMLVideoElement | HTMLIFrameElement) => {
      const want = wanted.get(node)
      if (!want) return
      if (node instanceof HTMLVideoElement) {
        if (want === 'play') node.play().catch(() => { })
        else node.pause()
      } else {
        controlEmbed(node, want)
      }
    }
    const set = (node: HTMLVideoElement | HTMLIFrameElement, want: 'play' | 'pause') => {
      wanted.set(node, want)
      apply(node)
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => set(e.target as HTMLVideoElement | HTMLIFrameElement, e.isIntersecting ? 'play' : 'pause')),
      { rootMargin: '300px 0px', threshold: 0.01 },
    )
    const onLoad = (event: Event) => {
      const node = event.target
      if (node instanceof HTMLVideoElement || node instanceof HTMLIFrameElement) apply(node)
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://player.vimeo.com') return
      let data: { event?: string } | null = null
      try {
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      } catch {
        return
      }
      if (data?.event !== 'ready') return
      const frame = media.find((node) => node instanceof HTMLIFrameElement && node.contentWindow === event.source)
      if (frame) apply(frame)
    }
    media.forEach((node) => wanted.set(node, 'pause'))
    media.forEach((node) => io.observe(node))
    row.addEventListener('load', onLoad, true)
    addEventListener('message', onMessage)
    return () => {
      io.disconnect()
      row.removeEventListener('load', onLoad, true)
      removeEventListener('message', onMessage)
    }
  }, [warm])
  return (
    <section className="reels" aria-labelledby="reels-title">
      <h2 id="reels-title" className="label wrap">
        {home.reels.label}
      </h2>
      <div ref={ref} className="reels-row">
        {items.map((p) => {
          const preview = resolveVideo(p.preview, { label: p.title, width: 720, height: 1280 })
          const ratio = parseRatio(preview.ratio) ?? 9 / 16
          return (
            <Link
              key={p.slug}
              href={`/work/${p.slug}`}
              className="reel-card"
              aria-label={p.title}
              data-cursor={global.labels.cursor.view}
              style={vars({ '--reel-ratio': ratio })}
            >
              <div className="media-fit">
                {preview.poster && <ContentImage className="reel-poster" src={preview.poster} alt="" width={720} height={1280} sizes="(max-width: 760px) 78vw, 320px" loading="lazy" decoding="async" />}
                {warm && <Video media={preview} title={p.title} muted loop loading="eager" preload="auto" ariaHidden />}
              </div>
            </Link>
          )
        })}
      </div>
      <blockquote className="wrap reels-quote">
        <p>“{home.quote.text}”</p>
        <footer>{home.quote.attribution}</footer>
      </blockquote>
    </section>
  )
}

export function Home() {
  const stage = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useCover(stage)
  useLit(title)
  const problemTitle = home.problem.lines.join(' ')
  return (
    <>
      {/* The reel pins while the problem slides up over it on its own sheet. */}
      <div ref={stage} className="hero-stage">
        <Hero />
        <div className="hero-sheet">
          <section className="wrap problem" aria-labelledby="problem-title">
            <p className="label">{home.problem.eyebrow}</p>
            <h2 ref={title} id="problem-title" className="problem-title" style={vars({ '--n': problemTitle.split(' ').length })}>
              <LitWords text={problemTitle} />
            </h2>
            <ul className="pains">
              {home.problem.pains.map((p, i) => (
                <li key={p} data-reveal style={vars({ '--i': i })}>
                  {p}
                </li>
              ))}
            </ul>
            <div className="problem-answer" data-reveal>
              <p>{home.problem.answer}</p>
              <Orb to={bookCall}>{global.ctas.bookCall}</Orb>
            </div>
          </section>
        </div>
      </div>

      <Clients names={home.clients.names} label={home.clients.label} />

      <section id="work" className="wrap home-work" aria-labelledby="work-title">
        <h2 id="work-title" className="label">
          {home.workList.label}
        </h2>
        <WorkList items={homeProjects} />
        <div className="more-row">
          <Link href="/work" className="pill-link" data-magnetic="0.25">
            {global.ctas.allWork} <sup>{homeProjects.length}</sup>
          </Link>
          <Link href={bookCall} className="pill-link" data-magnetic="0.25">
            {global.ctas.bookCall}
          </Link>
        </div>
      </section>

      <Reels items={reelProjects} />

      <Strip rows={stripRows} />

      <section className="wrap steps" aria-labelledby="offers-title">
        <h2 id="offers-title" className="label">
          {home.services.label}
        </h2>
        <ol>
          {home.services.items.map((o, i) => (
            <li key={o.title} data-reveal style={vars({ '--i': i })}>
              <span className="step-n">{n(i)}</span>
              <h3>{o.title}</h3>
              <p>{o.line}</p>
            </li>
          ))}
        </ol>
        <Link href={home.services.link.to} className="arrow-link">
          {home.services.link.label}
        </Link>
      </section>

      {/* Each step pins a little lower than the last, so they stack like file tabs. */}
      <section className="wrap steps deck" aria-labelledby="process-title">
        <h2 id="process-title" className="label">
          {home.process.label}
        </h2>
        <ol>
          {home.process.steps.map((p, i) => {
            const image = resolveImage(p.image, { label: p.title, width: 1200, height: 750 })
            return (
              <li key={p.title} style={vars({ '--i': i })}>
                <span className="step-n">{n(i)}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <ContentImage src={image.src} alt={image.alt} width={1200} height={750} sizes="(max-width: 760px) 100vw, 1200px" loading="lazy" decoding="async" />
              </li>
            )
          })}
        </ol>
      </section>

      <section className="wrap faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="label">
          {home.faq.label}
        </h2>
        {home.faq.items.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    </>
  )
}
