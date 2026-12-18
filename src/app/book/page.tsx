import type { Metadata } from 'next'
import { metadataFor } from '@/lib/metadata'
import { Book } from '@/views/Book'

export const metadata: Metadata = metadataFor('/book')

export default function BookPage() {
  return <Book />
}
