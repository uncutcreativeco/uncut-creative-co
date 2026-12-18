import type { Metadata } from 'next'
import { metadataFor } from '@/lib/metadata'
import { ContactPage } from '@/views/ContactPage'

export const metadata: Metadata = metadataFor('/contact')

export default function ContactPageRoute() {
  return <ContactPage />
}
