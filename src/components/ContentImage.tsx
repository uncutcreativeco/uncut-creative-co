import Image, { type ImageProps } from 'next/image'

export type ContentImageProps = Omit<ImageProps, 'src'> & { src: string }

/** Content-driven images use Next's optimizer; inline placeholders and SVGs are already optimal as-is. */
export function ContentImage({ src, unoptimized, ...props }: ContentImageProps) {
  const remote = /^https?:\/\//i.test(src)
  const optimizedHost = remote && ['i.ytimg.com', 'i.vimeocdn.com'].includes(new URL(src).hostname)
  // Preserve the content layer's arbitrary HTTPS support; add a host above and in next.config.ts to optimize it.
  const passthrough = src.startsWith('data:') || src.endsWith('.svg') || (remote && !optimizedHost)
  return <Image src={src} unoptimized={unoptimized ?? passthrough} {...props} />
}
