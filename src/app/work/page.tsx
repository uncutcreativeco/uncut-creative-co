import type { Metadata } from 'next'
import { metadataFor } from '@/lib/metadata'
import { WorkIndex } from '@/views/WorkIndex'

export const metadata: Metadata = metadataFor('/work')

export default function WorkPage() {
  return <WorkIndex />
}
