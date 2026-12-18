'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { global } from '@/data'
import { reducedMotion } from '@/motion'

const labelFor = (path: string) => global.curtain.labels[path] ?? (path.startsWith('/work/') ? global.curtain.labels['/work'] : '')
const reduced = () => reducedMotion()
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * A dark curtain with a curved edge. On client-side page changes it drops in with the page's name
 * and lifts again. Off for reduced motion.
 */
export function Curtain() {
  const pathname = usePathname()
  const [state, setState] = useState<'idle' | 'cover' | 'lift'>('idle')
  const [word, setWord] = useState('')
  const first = useRef(true)

  // Page changes: cover before the new page paints, then lift.
  useIso(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (reduced()) return
    setWord(labelFor(pathname))
    setState('cover')
    const t = setTimeout(() => setState('lift'), 380)
    return () => clearTimeout(t)
  }, [pathname])

  return (
    <div className="curtain" data-state={state} aria-hidden="true" onTransitionEnd={() => state === 'lift' && setState('idle')}>
      <p className="curtain-word">{word && <>• {word}</>}</p>
      <svg className="curtain-edge" viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 0 Q50 20 100 0 Z" />
      </svg>
    </div>
  )
}
