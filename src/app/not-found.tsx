import type { Metadata } from 'next'
import { notFoundMetadata } from '@/lib/metadata'
import { NotFound } from '@/views/NotFound'

export const metadata: Metadata = notFoundMetadata

export default function NotFoundPage() {
  return <NotFound />
}
