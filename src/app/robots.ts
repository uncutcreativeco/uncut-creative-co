import type { MetadataRoute } from 'next'
import { global, site } from '@/data'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: global.robots.disallow }],
    sitemap: `${site.url}/sitemap.xml`,
  }
}
