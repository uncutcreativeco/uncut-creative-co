import type { Metadata } from 'next'
import { global, site } from '@/data'
import { isRemote, sizeOf } from '@/data/media'
import { metaFor } from '@/lib/seo'

const absolute = (src: string) => (isRemote(src) ? src : new URL(src, `${site.url}/`).toString())

export function metadataFor(path: string): Metadata {
  const meta = metaFor(path)
  const image = meta.image || global.assets.shareImage.src
  const [fallbackWidth, fallbackHeight] = [global.assets.shareImage.width, global.assets.shareImage.height]
  const [width, height] = sizeOf(image) ?? [fallbackWidth, fallbackHeight]
  const canonical = new URL(meta.path === '/' ? '/' : meta.path, `${site.url}/`).toString()

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical },
    openGraph: {
      type: meta.type ?? 'website',
      siteName: site.name,
      title: meta.title,
      description: meta.description,
      url: canonical,
      images: [{ url: absolute(image), width, height, alt: global.assets.shareImage.alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [absolute(image)],
    },
  }
}

export const notFoundMetadata: Metadata = {
  title: global.notFound.meta.title,
  description: global.notFound.meta.description,
  alternates: null,
  robots: { index: false, follow: false },
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: global.notFound.meta.title,
    description: global.notFound.meta.description,
    images: [{ url: absolute(global.notFound.meta.image), width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: [absolute(global.notFound.meta.image)] },
}

export function StructuredData({ path }: { path: string }) {
  const jsonLd = metaFor(path).jsonLd
  if (!jsonLd) return null
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
}
