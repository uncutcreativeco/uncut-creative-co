'use client'

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ContentImage } from './ContentImage'
import { reducedMotion } from '@/motion'

const SCENE_URL = '/assets/hero/valley.htm'

/**
 * The supplied Three.js valley runs in a same-origin, decorative iframe so its legacy
 * Webpack runtime cannot collide with Next's. The iframe is pointer-transparent: local
 * pointer coordinates are forwarded to it, preserving both the scene and site cursor.
 * Its camera is fixed by the scene bootstrap; only the cursor and ambient flowers move.
 */
export function FlowerValley() {
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Reduced-motion visitors keep the composed still and never download the 3D bundle.
    if (reducedMotion()) return
    setEnabled(true)
    let visible = true
    const sendActivity = () => {
      frame.current?.contentWindow?.postMessage(
        { type: 'uncut:flower-valley-active', active: visible && !document.hidden },
        location.origin,
      )
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'uncut:flower-valley-ready') {
        setReady(true)
        sendActivity()
      }
      if (event.data?.type === 'uncut:flower-valley-unavailable') setEnabled(false)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sendActivity()
      },
      { threshold: 0.01 },
    )
    if (host.current) io.observe(host.current)
    addEventListener('message', onMessage)
    document.addEventListener('visibilitychange', sendActivity)
    return () => {
      io.disconnect()
      removeEventListener('message', onMessage)
      document.removeEventListener('visibilitychange', sendActivity)
    }
  }, [])

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !host.current) return
    const rect = host.current.getBoundingClientRect()
    frame.current?.contentWindow?.postMessage(
      {
        type: 'uncut:hero-pointer',
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      },
      location.origin,
    )
  }

  return (
    <div ref={host} className="flower-valley" data-ready={ready} onPointerMove={onPointerMove} aria-hidden="true">
      <ContentImage
        className="flower-valley-poster"
        src="/assets/hero/valley-poster.webp"
        alt=""
        width={1600}
        height={900}
        sizes="100vw"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
      {enabled && <iframe ref={frame} src={SCENE_URL} title="Interactive flower valley" tabIndex={-1} />}
      <span className="flower-valley-shade" />
    </div>
  )
}
