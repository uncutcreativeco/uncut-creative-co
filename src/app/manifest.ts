import type { MetadataRoute } from 'next'
import { global } from '@/data'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: global.manifest.name,
    short_name: global.manifest.shortName,
    display: global.manifest.display as MetadataRoute.Manifest['display'],
    theme_color: global.theme.color,
    background_color: global.theme.background,
    icons: [{ src: global.assets.favicon.src, sizes: '512x512', type: 'image/png' }],
  }
}
