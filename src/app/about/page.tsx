import type { Metadata } from 'next'
import { metadataFor, StructuredData } from '@/lib/metadata'
import { About } from '@/views/About'

export const metadata: Metadata = metadataFor('/about')

export default function AboutPage() {
  return (
    <>
      <StructuredData path="/about" />
      <About />
    </>
  )
}
