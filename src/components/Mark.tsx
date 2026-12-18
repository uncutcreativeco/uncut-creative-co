import { ContentImage } from '@/components/ContentImage'
import { global } from '@/data'
import { resolveImage } from '@/data/media'

const WIDTH = 755
const HEIGHT = 485

/** The supplied UnCut artwork, with a dark-text variant for light surfaces. `size` is its displayed height. */
export function Mark({ size = 34 }: { size?: number }) {
  const fallback = { label: 'IMG-LOGO', width: WIDTH, height: HEIGHT }
  const logo = resolveImage(global.assets.logo, fallback)
  const ink = resolveImage(global.assets.logoInk, fallback)
  const width = Math.round((size * WIDTH) / HEIGHT)
  return (
    <>
      <ContentImage className="mark mark--color" src={logo.src} width={width} height={size} sizes={`${width}px`} alt={logo.alt} aria-hidden="true" decoding="async" unoptimized />
      <ContentImage className="mark mark--ink" src={ink.src} width={width} height={size} sizes={`${width}px`} alt={ink.alt} aria-hidden="true" decoding="async" unoptimized />
    </>
  )
}
