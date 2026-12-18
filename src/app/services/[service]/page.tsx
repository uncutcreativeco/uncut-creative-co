import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { services } from '@/data'
import { metadataFor, notFoundMetadata, StructuredData } from '@/lib/metadata'
import { ServiceDetail } from '@/views/ServiceDetail'

type ServicePageProps = { params: Promise<{ service: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(services.subPages).map((service) => ({ service }))
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { service } = await params
  return services.subPages[service] ? metadataFor(`/services/${service}`) : notFoundMetadata
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { service } = await params
  if (!services.subPages[service]) notFound()
  return (
    <>
      <StructuredData path={`/services/${service}`} />
      <ServiceDetail service={service} />
    </>
  )
}
