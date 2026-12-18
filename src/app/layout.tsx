import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { SiteShell } from '@/components/SiteShell'
import { global, site } from '@/data'
import { metadataFor } from '@/lib/metadata'
import '@/styles.css'

const displayFont = localFont({
  src: '../../node_modules/@fontsource-variable/oswald/files/oswald-latin-wght-normal.woff2',
  variable: '--font-oswald',
  weight: '200 700',
  display: 'swap',
  fallback: ['Arial Narrow', 'Impact', 'sans-serif'],
})

const bodyFont = localFont({
  src: [
    { path: '../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-ibm-plex-sans',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'sans-serif'],
})

export const metadata: Metadata = {
  ...metadataFor('/'),
  metadataBase: new URL(site.url),
  applicationName: site.name,
  keywords: global.seo.knowsAbout,
  creator: site.name,
  publisher: site.name,
  icons: {
    icon: [{ url: global.assets.favicon.src, type: 'image/png', sizes: '512x512' }],
    apple: [{ url: global.assets.appleTouchIcon.src, sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: global.theme.color,
  colorScheme: 'light dark',
}

/** Applies saved preferences before paint and corrects Chromium's emulated-iframe density. */
const bootstrap = `
document.documentElement.classList.add('js')
try {
  var m = new URLSearchParams(location.search).get('motion')
  if (m === 'on' || m === 'off') localStorage.setItem('motion', m)
  if (localStorage.getItem('motion') === 'on') document.documentElement.classList.add('motion-on')
} catch (e) {}
try {
  var t = localStorage.getItem('theme')
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  document.documentElement.dataset.theme = t
} catch (e) { document.documentElement.dataset.theme = 'light' }
;(function () {
  try {
    if (!window.ResizeObserver) return
    var probe = document.createElement('div')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:100px;opacity:0;pointer-events:none;z-index:-1'
    ;(document.body || document.documentElement).appendChild(probe)
    var host = 0
    var apply = function () {
      var emulated = window.devicePixelRatio || 1
      if (!host || !(emulated > host * 1.02)) return
      var fit = Math.max(0.25, Math.min(1, host / emulated))
      document.documentElement.style.setProperty('--embed-fit', fit.toFixed(4))
      document.documentElement.classList.add('embed-fit')
    }
    new ResizeObserver(function (entries) {
      var box = entries[0].devicePixelContentBoxSize
      if (!box || !box[0] || !box[0].inlineSize) return
      host = box[0].inlineSize / 100
      apply()
    }).observe(probe, { box: 'device-pixel-content-box' })
    addEventListener('resize', apply)
  } catch (e) {}
})()
`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${displayFont.variable} ${bodyFont.variable}`}>
      <head>
        <link rel="preconnect" href="https://ik.imagekit.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://player.vimeo.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://i.vimeocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://f.vimeocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://vod-adaptive-ak.vimeocdn.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://vimeo.com" />
        <link rel="dns-prefetch" href="https://www.youtube-nocookie.com" />
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
