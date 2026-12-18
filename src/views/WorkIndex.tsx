import { WorkGrid } from '@/components/WorkGrid'
import { projects, work } from '@/data'

export function WorkIndex() {
  return (
    <div className="page wrap">
      <header className="page-head">
        <p className="label">
          {work.page.eyebrow} · {projects.length}
        </p>
        <h1 className="page-title">{work.page.title}</h1>
      </header>
      <h2 className="sr-only">{work.page.srTitle}</h2>
      <WorkGrid />
    </div>
  )
}
