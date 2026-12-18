// @ts-ignore OpenNext generates this module during `opennextjs-cloudflare build`.
import { default as handler } from './.open-next/worker.js'

const MEDIA = /^\/assets\/.+\.(mp4|webm|mov|mp3|m4a)$/i

/** Serve cached full objects as byte ranges so iOS can play and every browser can seek local media. */
async function ranged(request: Request, assets: Fetcher) {
  const cache = (caches as unknown as { default: Cache }).default
  const hit = await cache.match(request)
  if (hit?.status === 206) return hit

  const key = new Request(request.url)
  const full = await assets.fetch(key)
  if (full.status !== 200) return full
  const headers = new Headers(full.headers)
  headers.set('Accept-Ranges', 'bytes')
  const cacheable = new Response(full.body, { status: 200, headers })
  await cache.put(key, cacheable.clone())
  return (await cache.match(request)) ?? cacheable
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (env.ASSETS && request.method === 'GET' && request.headers.has('range') && MEDIA.test(url.pathname)) {
      return ranged(request, env.ASSETS)
    }
    return handler.fetch(request, env, ctx)
  },
} satisfies ExportedHandler<CloudflareEnv>
