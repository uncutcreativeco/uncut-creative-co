import type { Metadata } from 'next'
import { metadataFor } from '@/lib/metadata'
import { ServicesPage } from '@/views/ServicesPage'

export const metadata: Metadata = metadataFor('/services')

export default function ServicesPageRoute() {
  return <ServicesPage />
}
