import imageSizes from './imageSizes.json'
import type { ImageMedia, VideoMedia } from './types'

/** Intrinsic dimensions keep placeholder and final-media slots stable before files load. */
export const sizeOf = (src: string) => (imageSizes as Record<string, number[]>)[src] as [number, number] | undefined

/** Any media source can be a local file or a full hosted URL. */
export const isRemote = (src: string) => /^https?:\/\//i.test(src)

const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** A neutral grey SVG placeholder, kept at the same aspect ratio as the media it replaces. */
export function placeholderSrc(label: string, width: number, height: number) {
  const fontSize = Math.max(18, Math.floor(Math.min(width, height) / 12))
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="#b0b0b0"/>` +
    `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="${fontSize}" fill="#222">${esc(label)}</text>` +
    '</svg>'
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export type VideoProvider = 'youtube' | 'vimeo'
export type VideoEmbed = { provider: VideoProvider; id: string; hash?: string; thumbnail?: string }

const youtubeId = (id: string | null | undefined) => (id && /^[A-Za-z0-9_-]{6,}$/.test(id) ? id : undefined)

/** Recognises YouTube and Vimeo page URLs, so the JSON can store the link someone copies from the browser. */
export function videoEmbed(src?: string): VideoEmbed | null {
  if (!src) return null
  let url: URL
  try {
    url = new URL(src.trim())
  } catch {
    return null // a local /assets path or a direct file URL: the <video> element plays it
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.replace(/^www\./, '').toLowerCase()

  if (host === 'youtu.be') {
    const id = youtubeId(url.pathname.split('/').filter(Boolean)[0])
    return id ? { provider: 'youtube', id, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    const fromPath = ['shorts', 'embed', 'live', 'v'].includes(parts[0]) ? parts[1] : undefined
    const id = youtubeId(url.searchParams.get('v') ?? fromPath)
    return id ? { provider: 'youtube', id, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    const index = parts.findIndex((part) => /^\d+$/.test(part))
    if (index === -1) return null
    const id = parts[index]
    const next = parts[index + 1]
    const hash = next && /^[A-Za-z0-9]+$/.test(next) ? next : (url.searchParams.get('h') ?? undefined)
    return { provider: 'vimeo', id, hash }
  }
  return null
}

type EmbedOptions = {
  autoPlay?: boolean
  controls?: boolean
  loop?: boolean
  muted?: boolean
  /** Vimeo's chromeless background mode: autoplay, muted, looped, no title or controls. */
  background?: boolean
  /** The page origin, needed by YouTube's postMessage API when play/pause is controlled from the page. */
  origin?: string
}

/** Builds the privacy-friendly embed URL. Autoplay is always muted, so browsers allow it. */
export function embedUrl(embed: VideoEmbed, options: EmbedOptions = {}) {
  const controls = options.controls ?? false
  const autoPlay = options.autoPlay ?? true
  const loop = options.loop ?? true
  const muted = options.muted ?? !controls
  if (embed.provider === 'youtube') {
    const params = new URLSearchParams({
      autoplay: autoPlay ? '1' : '0',
      mute: muted ? '1' : '0',
      controls: controls ? '1' : '0',
      loop: loop ? '1' : '0',
      playlist: embed.id,
      playsinline: '1',
      rel: '0',
      modestbranding: '1',
      iv_load_policy: '3',
      enablejsapi: '1',
    })
    if (!controls) params.set('disablekb', '1')
    if (options.origin) params.set('origin', options.origin)
    return `https://www.youtube-nocookie.com/embed/${embed.id}?${params.toString()}`
  }
  const hash = embed.hash ? `&h=${encodeURIComponent(embed.hash)}` : ''
  if (options.background ?? !controls) {
    return `https://player.vimeo.com/video/${embed.id}?background=1&autoplay=1&muted=1&loop=1&autopause=0&api=1${hash}`
  }
  return `https://player.vimeo.com/video/${embed.id}?autoplay=${autoPlay ? 1 : 0}&muted=${muted ? 1 : 0}&loop=${loop ? 1 : 0}&controls=${controls ? 1 : 0}&autopause=0&api=1${hash}`
}

/** YouTube and Vimeo listen to small JSON messages instead of exposing native <video> methods. */
export function embedCommand(provider: VideoProvider, action: 'play' | 'pause') {
  return provider === 'youtube'
    ? JSON.stringify({ event: 'command', func: action === 'play' ? 'playVideo' : 'pauseVideo', args: '' })
    : JSON.stringify({ method: action })
}

/** Sends a play/pause command to an embed frame created by the Video component. */
export function controlEmbed(frame: HTMLIFrameElement, action: 'play' | 'pause') {
  const provider = frame.dataset.embed
  if (provider === 'youtube' || provider === 'vimeo') frame.contentWindow?.postMessage(embedCommand(provider, action), '*')
}

/** Parses a CSS aspect-ratio string such as "16/9" into a numeric width / height ratio. */
export function parseRatio(ratio?: string): number | undefined {
  if (!ratio) return undefined
  const parts = ratio.split('/').map((part) => Number(part.trim()))
  if (parts.length === 1 && Number.isFinite(parts[0]) && parts[0] > 0) return parts[0]
  if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n > 0)) return parts[0] / parts[1]
  return undefined
}

type Fallback = { label: string; width: number; height: number }

/** Missing image files become a labelled grey box at the intended ratio, without changing the layout. */
export function resolveImage(image: ImageMedia | undefined, fallback: Fallback): ImageMedia {
  if (image?.src) return image
  return {
    src: placeholderSrc(fallback.label, fallback.width, fallback.height),
    alt: image?.alt || fallback.label,
    ratio: image?.ratio,
  }
}

/** Missing videos keep their poster slot; an empty source shows the labelled poster rather than a broken player. */
export function resolveVideo(video: VideoMedia | undefined, fallback: Fallback): VideoMedia {
  const embed = videoEmbed(video?.src)
  const poster = video?.poster || embed?.thumbnail || placeholderSrc(fallback.label, fallback.width, fallback.height)
  if (video?.src) return { ...video, poster }
  return {
    src: '',
    poster,
    alt: video?.alt || fallback.label,
    ratio: video?.ratio,
  }
}
