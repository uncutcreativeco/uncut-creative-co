import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProject, projects } from '@/data'
import { metadataFor, notFoundMetadata, StructuredData } from '@/lib/metadata'
import { Work } from '@/views/Work'

type WorkPageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const { slug } = await params
  return getProject(slug) ? metadataFor(`/work/${slug}`) : notFoundMetadata
}

export default async function ProjectPage({ params }: WorkPageProps) {
  const { slug } = await params
  if (!getProject(slug)) notFound()
  return (
    <>
      <StructuredData path={`/work/${slug}`} />
      <Work slug={slug} />
    </>
  )
}
