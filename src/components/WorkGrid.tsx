'use client'

import { useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { ContentImage } from '@/components/ContentImage'
import { filterCount, global, projects, work } from '@/data'
import type { Category, Project } from '@/data/types'
import { resolveImage } from '@/data/media'

type FilterId = 'all' | Category

const matches = (p: Project, f: FilterId) => f === 'all' || p.category === f
const shownFilters = work.filters.filter((f) => projects.some((p) => matches(p, f.id)))

export function WorkCard({ p, featured = false, i = 0 }: { p: Project; featured?: boolean; i?: number }) {
  const cover = resolveImage(p.cover, { label: p.title, width: 800, height: 500 })
  return (
    <li className="work-card" data-featured={featured} data-reveal={i > 0 || undefined} style={{ '--i': i % 3 } as CSSProperties}>
      <Link href={`/work/${p.slug}`} className="work-link" data-cursor={global.labels.cursor.view}>
        <div className="work-media">
          {/* the first card is the page's largest paint: load it now and show it without waiting for the reveal */}
          <ContentImage
            src={cover.src}
            sizes={featured ? '(max-width: 760px) 100vw, 800px' : '(max-width: 760px) 100vw, 400px'}
            alt={cover.alt}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={i === 0 ? 'high' : undefined}
            width={800}
            height={500}
          />
          {p.video.src && (
            <span className="play-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </div>
        <div className="work-body">
          <h3>{p.title}</h3>
          <p className="work-for">
            <span>{p.client}</span> · {p.kind}
          </p>
          {featured && <p className="work-summary">{p.summary}</p>}
          <ul className="tags">
            {p.details.slice(0, featured ? 6 : 4).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </Link>
    </li>
  )
}

export function WorkGrid() {
  const [filter, setFilter] = useState<FilterId>('all')
  const shown = projects.filter((p) => matches(p, filter))

  return (
    <>
      <div className="chips" role="group" aria-label={work.filterAria}>
        {shownFilters.map((f) => (
          <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
            <span className="chip-count">{filterCount(f.id)}</span>
          </button>
        ))}
      </div>
      <ul className="work-grid bento">
        {shown.map((p, i) => (
          <WorkCard key={p.slug} p={p} featured={i === 0 && filter === 'all'} i={i} />
        ))}
      </ul>
    </>
  )
}
