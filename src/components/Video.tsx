'use client'

import { useEffect, useRef } from 'react'
import type { VideoMedia } from '@/data/types'
import { embedUrl, parseRatio, videoEmbed } from '@/data/media'
import { site } from '@/data'

type VideoProps = {
  media: VideoMedia
  /** Accessible name for the embed; a non-empty `media.alt` takes precedence. */
  title: string
  className?: string
  controls?: boolean
  autoPlay?: boolean
  muted?: boolean
  loop?: boolean
  preload?: 'none' | 'metadata' | 'auto'
  loading?: 'eager' | 'lazy'
  /** Background clips are decorative: kept out of the accessibility tree and the tab order. */
  ariaHidden?: boolean
  /** Reports the video's intrinsic width / height once known. */
  onAspectRatio?: (ratio: number) => void
}

/**
 * One video slot that accepts a local/remote file or a YouTube/Vimeo link.
 * Files play in a native <video>; links become a muted, privacy-friendly embed.
 */
export function Video({ media, title, className, controls = false, autoPlay = false, muted = false, loop = false, preload = 'none', loading, ariaHidden = false, onAspectRatio }: VideoProps) {
  const embed = videoEmbed(media.src)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const onAspectRatioRef = useRef(onAspectRatio)
  onAspectRatioRef.current = onAspectRatio

  useEffect(() => {
    if (!onAspectRatioRef.current) return
    if (!embed) {
      const el = videoRef.current
      if (el && el.videoWidth > 0 && el.videoHeight > 0) {
        onAspectRatioRef.current(el.videoWidth / el.videoHeight)
      }
      return
    }
    if (embed.provider === 'youtube') {
      if (/\/shorts\//i.test(media.src)) onAspectRatioRef.current(9 / 16)
      return
    }

    const controller = new AbortController()
    let resolved = false
    const report = (w: number, h: number) => {
      if (resolved || !(w > 0 && h > 0)) return
      resolved = true
      onAspectRatioRef.current?.(w / h)
    }

    // A configured ratio is authoritative: no third-party metadata request is needed just to size the player.
    if (parseRatio(media.ratio)) return

    // Otherwise query Vimeo oEmbed early so the container adjusts before the player finishes loading.
    const canonical = embed.hash ? `https://vimeo.com/${embed.id}/${embed.hash}` : `https://vimeo.com/${embed.id}`
    fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(canonical)}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        const dimensions = data as { width?: unknown; height?: unknown } | null
        if (dimensions && typeof dimensions.width === 'number' && typeof dimensions.height === 'number') {
          report(dimensions.width, dimensions.height)
        }
      })
      .catch(() => {})

    let vimeoWidth = 0
    let vimeoHeight = 0
    const queryDimensions = () => {
      const win = iframeRef.current?.contentWindow
      if (!win) return
      win.postMessage(JSON.stringify({ method: 'getVideoWidth', value: '' }), 'https://player.vimeo.com')
      win.postMessage(JSON.stringify({ method: 'getVideoHeight', value: '' }), 'https://player.vimeo.com')
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://player.vimeo.com') return
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return
      let data: { event?: string; method?: string; value?: unknown }
      try {
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      } catch {
        return
      }
      if (!data || typeof data !== 'object') return
      if (data.event === 'ready') queryDimensions()
      if (data.method === 'getVideoWidth' && typeof data.value === 'number') vimeoWidth = data.value
      if (data.method === 'getVideoHeight' && typeof data.value === 'number') vimeoHeight = data.value
      if (vimeoWidth > 0 && vimeoHeight > 0) report(vimeoWidth, vimeoHeight)
    }
    addEventListener('message', onMessage)
    return () => {
      controller.abort()
      removeEventListener('message', onMessage)
    }
  }, [embed?.provider, embed?.id, embed?.hash, media.src, media.ratio])

  if (embed) {
    return (
      <iframe
        ref={iframeRef}
        className={className}
        src={embedUrl(embed, { autoPlay, controls, loop, muted, background: false, origin: site.url })}
        title={media.alt || title}
        loading={loading ?? (controls ? 'eager' : 'lazy')}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        data-embed={embed.provider}
        aria-hidden={ariaHidden || undefined}
        tabIndex={ariaHidden ? -1 : undefined}
      />
    )
  }
  return (
    <video
      ref={videoRef}
      className={className}
      src={media.src || undefined}
      poster={media.poster || undefined}
      controls={controls}
      muted={muted}
      loop={loop}
      autoPlay={autoPlay}
      playsInline
      preload={preload}
      onLoadedMetadata={(e) => {
        const v = e.currentTarget
        if (v.videoWidth > 0 && v.videoHeight > 0) onAspectRatioRef.current?.(v.videoWidth / v.videoHeight)
      }}
      aria-label={ariaHidden ? undefined : media.alt}
      aria-hidden={ariaHidden || undefined}
    />
  )
}
