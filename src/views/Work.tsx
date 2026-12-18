'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { ContentImage } from '@/components/ContentImage'
import { bookCall, getProject, global, nextProject, relatedService, work } from '@/data'
import { parseRatio, resolveImage, resolveVideo } from '@/data/media'
import { Orb } from '@/components/Orb'
import { Video } from '@/components/Video'
import { NotFound } from './NotFound'

/** "Want something like this?" pinned after the case header, without covering video controls or the footer CTA. */
function BookBar() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    let footerIn = false
    const players = [...document.querySelectorAll('.case video, .case iframe')]
    const overControls = () =>
      players.some((player) => {
        const { bottom } = player.getBoundingClientRect()
        return bottom > innerHeight - 112 && bottom < innerHeight + 50
      })
    const update = () => setShown(scrollY > 480 && !footerIn && !overControls())
    const footer = document.querySelector('.site-footer')
    const io = new IntersectionObserver(([e]) => ((footerIn = e.isIntersecting), update()))
    if (footer) io.observe(footer)
    addEventListener('scroll', update, { passive: true })
    return () => {
      io.disconnect()
      removeEventListener('scroll', update)
    }
  }, [])
  return (
    <aside className="book-bar" data-shown={shown} inert={!shown} aria-label={work.casePage.bookAria}>
      <p>{work.casePage.bookText}</p>
      <Link href={bookCall} className="btn btn-sm">
        {global.ctas.bookCall}
      </Link>
    </aside>
  )
}

export function Work({ slug }: { slug: string }) {
  const [detected, setDetected] = useState<{ src: string; ratio: number } | null>(null)
  const project = getProject(slug)
  if (!project) return <NotFound />
  const next = nextProject(project)
  const nextCover = resolveImage(next.cover, { label: next.title, width: 800, height: 500 })
  const fallbackRatio = parseRatio(project.video.ratio) ?? 16 / 9
  const projectVideo = resolveVideo(project.video, {
    label: project.title,
    width: fallbackRatio < 1 ? 720 : 1280,
    height: fallbackRatio < 1 ? 1280 : 720,
  })
  const ratio = detected?.src === projectVideo.src ? detected.ratio : fallbackRatio
  const orientation = ratio < 0.9 ? 'portrait' : ratio <= 1.1 ? 'square' : 'landscape'
  const related = relatedService(project)

  return (
    <article className="case">
      <header className="wrap case-head">
        <h1 className="case-title">{project.headline ?? project.title}</h1>
        <p className="case-summary">{project.summary}</p>
        <dl className="case-meta">
          <div>
            <dt>{work.casePage.meta.role}</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>{work.casePage.meta.client}</dt>
            <dd>{project.client}</dd>
          </div>
          <div>
            <dt>{work.casePage.meta.details}</dt>
            <dd>{project.details.map((t) => t.replaceAll(' ', '\u00a0')).join(' · ')}</dd>
          </div>
        </dl>
        {project.body.length > 0 && (
          <ul className="case-story">
            {project.body.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        {project.links.length > 0 && (
          <div className="case-links">
            {project.links.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        )}
        <Link href={related.to} className="arrow-link">
          {related.label}
        </Link>
      </header>

      <section className="case-media" aria-label={work.casePage.workAria}>
        <figure className="case-video" data-orientation={orientation} style={{ '--video-ratio': String(ratio) } as CSSProperties}>
          <div className="media-fit">
            <Video media={projectVideo} title={project.title} controls onAspectRatio={(nextRatio) => setDetected({ src: projectVideo.src, ratio: nextRatio })} />
          </div>
        </figure>
      </section>

      <nav className="wrap case-next" aria-label={work.casePage.nextAria}>
        <Link href={`/work/${next.slug}`} data-cursor={global.labels.cursor.next}>
          <span className="label">{work.casePage.next}</span>
          <span className="case-next-title">{next.title}</span>
          <ContentImage src={nextCover.src} sizes="(max-width: 760px) 100vw, 260px" alt={nextCover.alt} width={800} height={500} loading="lazy" decoding="async" />
        </Link>
        <Orb to="/work">{work.casePage.allWork}</Orb>
      </nav>
      <BookBar />
    </article>
  )
}
