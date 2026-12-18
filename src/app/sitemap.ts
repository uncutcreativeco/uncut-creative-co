import type { MetadataRoute } from 'next'
import { site } from '@/data'
import { publicPaths } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({
    url: `${site.url}${path === '/' ? '/' : path}`,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path.split('/').length === 2 ? 0.8 : 0.7,
  }))
}
