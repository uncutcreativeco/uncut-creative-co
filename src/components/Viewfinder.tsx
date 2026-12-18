'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { preload } from 'react-dom'
import { home, site } from '@/data'
import { embedCommand, embedUrl, resolveVideo, videoEmbed } from '@/data/media'
import { reducedMotion } from '@/motion'

// Wide screens past 1300 px would stretch the 720p cut 1.25-1.5x: they get the 1080p one (webm only; without VP9 the
// browser falls through to the 720p mp4).
const BIG = '(min-width: 1300px)'
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
// Camera-style timecode HH:MM:SS:FF at 24 fps.
const timecode = (s: number) => `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad((s % 1) * 24)}`

/** The hero showreel inside the brand's viewfinder: REC light, running timecode, the project on screen, and a pause control. */
export function Viewfinder() {
  const video = useRef<HTMLVideoElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const [rolling, setRolling] = useState(false)
  const [held, setHeld] = useState(false)
  const [embedReady, setEmbedReady] = useState(false)
  const desktop = resolveVideo(home.hero.video.desktop, { label: 'VID-HERO', width: 1280, height: 720 })
  const hd = resolveVideo(home.hero.video.hd, { label: 'VID-HERO HD', width: 1920, height: 1080 })
  const embed = videoEmbed(desktop.src)
  // Desktop and mobile always share the exact same hero video and opening frame poster.
  const poster = desktop.poster ?? ''
  const posters = { '--poster': `url(${poster})` } as CSSProperties
  // Embeds can't report currentTime to us, so the HUD clock runs locally while they are playing.
  const elapsed = useRef(0)
  const clockFrame = useRef(0)
  const clockLast = useRef(0)
  const embedPaused = useRef(false)
  const runClock = () => {
    cancelAnimationFrame(clockFrame.current)
    clockLast.current = 0
    const tick = (now: number) => {
      if (clockLast.current) elapsed.current += Math.min(0.1, (now - clockLast.current) / 1000)
      clockLast.current = now
      if (tc.current) tc.current.textContent = timecode(elapsed.current)
      clockFrame.current = requestAnimationFrame(tick)
    }
    clockFrame.current = requestAnimationFrame(tick)
  }
  const stopClock = () => {
    cancelAnimationFrame(clockFrame.current)
    clockLast.current = 0
  }
  const command = (action: 'play' | 'pause') => {
    if (embed) frame.current?.contentWindow?.postMessage(embedCommand(embed.provider, action), '*')
  }
  const toggle = () => {
    if (embed) {
      if (rolling) {
        embedPaused.current = true
        stopClock()
        setRolling(false)
        command('pause')
      } else {
        embedPaused.current = false
        setHeld(false)
        setRolling(true)
        runClock()
        command('play')
      }
      return
    }
    const player = video.current
    if (!player) return
    if (player.paused) {
      setHeld(false)
      player.play().catch(() => setHeld(true))
    } else {
      player.pause()
    }
  }

  useEffect(() => {
    if (embed) return
    const v = video.current
    if (!v) return
    if (reducedMotion()) {
      v.pause()
      setHeld(true)
    } else {
      v.play().catch(() => setHeld(true))
    }
    // Only while the reel plays. The timecode goes straight into its span when its 24 fps frame changes, avoiding
    // a React re-render 24 times a second (the phone's main thread and battery).
    let raf = 0
    let frameId = -1
    const tick = () => {
      const f = Math.floor(v.currentTime * 24)
      if (f !== frameId) {
        frameId = f
        if (tc.current) tc.current.textContent = timecode(v.currentTime)
      }
      raf = requestAnimationFrame(tick)
    }
    const run = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }
    const stop = () => cancelAnimationFrame(raf)
    v.addEventListener('playing', run)
    v.addEventListener('pause', stop)
    if (!v.paused) run()
    // Scrolled past, the reel pauses (decoding video nobody sees drains a phone) and picks up again on the way back.
    // It only resumes a pause of its own, so a visitor's pause stays put.
    let parked = false
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !v.paused) {
        parked = true
        v.pause()
      } else if (e.isIntersecting && parked) {
        parked = false
        v.play().catch(() => { })
      }
    })
    io.observe(v)
    return () => {
      stop()
      io.disconnect()
      v.removeEventListener('playing', run)
      v.removeEventListener('pause', stop)
    }
    // The media choice is fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Embeds: start the HUD clock, reveal the iframe once video playback begins over the instant poster, and pause off-screen.
  useEffect(() => {
    if (!embed) return
    const iframe = frame.current
    const clock = reducedMotion()
    embedPaused.current = clock
    setHeld(clock)
    let fallbackTimer = 0
    const onLoad = () => {
      if (embedPaused.current) {
        command('pause')
        return
      }
      command('play')
      // Fallback reveal in case the player suppresses postMessage events.
      fallbackTimer = window.setTimeout(() => setEmbedReady(true), 900)
    }
    const onMessage = (event: MessageEvent) => {
      if (!iframe || event.source !== iframe.contentWindow) return
      let data: { event?: string } | null = null
      try {
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      } catch {
        return
      }
      if (!data || typeof data !== 'object') return
      if (data.event === 'ready') {
        if (embed.provider === 'vimeo') {
          iframe.contentWindow?.postMessage(JSON.stringify({ method: 'addEventListener', value: 'play' }), '*')
          iframe.contentWindow?.postMessage(JSON.stringify({ method: 'addEventListener', value: 'timeupdate' }), '*')
        }
        command(embedPaused.current ? 'pause' : 'play')
      }
      if (data.event === 'play' || data.event === 'timeupdate') {
        clearTimeout(fallbackTimer)
        setHeld(false)
        setEmbedReady(true)
      }
    }
    if (clock) {
      setRolling(false)
      iframe?.addEventListener('load', onLoad, { once: true })
      command('pause')
    } else {
      setRolling(true)
      runClock()
      iframe?.addEventListener('load', onLoad, { once: true })
    }
    addEventListener('message', onMessage)
    let parked = false
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        if (!embedPaused.current) {
          parked = true
          stopClock()
          setRolling(false)
          command('pause')
        }
      } else if (parked) {
        parked = false
        if (!embedPaused.current) {
          runClock()
          setRolling(true)
          command('play')
        }
      }
    })
    if (iframe) io.observe(iframe)
    return () => {
      clearTimeout(fallbackTimer)
      iframe?.removeEventListener('load', onLoad)
      removeEventListener('message', onMessage)
      stopClock()
      io.disconnect()
    }
    // The embed identity is fixed for the life of the page; the clock helpers only touch refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embed?.provider, embed?.id])

  if (poster) preload(poster, { as: 'image', fetchPriority: 'high' })

  const labels = home.hero.labels
  return (
    <figure className="viewfinder" data-rolling={rolling} data-embed-ready={embedReady} style={posters}>
      {embed ? (
        <div className="vf-fit">
          <div className="media-fit">
            <iframe
              ref={frame}
              className="vf-embed"
              src={embedUrl(embed, { autoPlay: true, controls: false, loop: true, muted: true, background: true, origin: site.url })}
              title={desktop.alt}
              width="100%"
              height="100%"
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              aria-hidden="true"
              tabIndex={-1}
              inert
            />
          </div>
        </div>
      ) : (
        <video
          ref={video}
          poster={poster || undefined}
          muted
          loop
          playsInline
          preload="auto"
          onPlaying={() => {
            setHeld(false)
            setRolling(true)
          }}
          onPause={() => setRolling(false)}
          aria-label={desktop.alt}
        >
          <source media={BIG} src={hd.webm || undefined} type="video/webm" />
          <source src={desktop.webm || undefined} type="video/webm" />
          <source src={desktop.src || undefined} type="video/mp4" />
        </video>
      )}
      <span className="vf-corner tl" aria-hidden="true" />
      <span className="vf-corner tr" aria-hidden="true" />
      {!held && <span className="vf-cross" aria-hidden="true" />}
      {held && !rolling && (
        <button type="button" className="vf-play" onClick={toggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
          {labels.play}
        </button>
      )}
      <figcaption className="vf-hud">
        <span className="vf-rec">
          <i aria-hidden="true" />
          {rolling ? labels.rec : labels.standby}
          <span className="vf-tc" ref={tc}>
            {timecode(0)}
          </span>
        </span>
        {home.hero.showreel.url && (
          <a className="vf-clip" href={home.hero.showreel.url} target="_blank" rel="noopener noreferrer">
            <span>{home.hero.showreel.label}</span>
            <span aria-hidden="true">&nbsp;↗</span>
          </a>
        )}
      </figcaption>
      <button type="button" className="vf-toggle" onClick={toggle} aria-label={rolling ? labels.pause : labels.playToggle}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {rolling ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
    </figure>
  )
}
