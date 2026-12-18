// Regenerate the review-only grey assets. Supply FFMPEG=/path/to/ffmpeg when ffmpeg is not on PATH.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const assets = join(root, 'public', 'assets')
const ffmpeg = process.env.FFMPEG || 'ffmpeg'

function out(sub) {
  const dir = join(assets, sub)
  mkdirSync(dir, { recursive: true })
  return dir
}

writeFileSync(
  join(out('global'), 'IMG-LOGO.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#b0b0b0"/><text x="256" y="256" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="48" fill="#222">IMG-LOGO</text></svg>',
)

function render(sub, id, width, height, extension, seconds = 0) {
  const output = join(out(sub), `${id}.${extension}`)
  const fontSize = Math.max(20, Math.floor(Math.min(width, height) / 12))
  const video = `color=c=0xb0b0b0:s=${width}x${height}:r=24:d=${seconds || 1}`
  const label = `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${id}':fontcolor=0x222222:fontsize=${fontSize}:x=(w-text_w)/2:y=(h-text_h)/2`
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', video, '-vf', label]
  if (seconds) {
    args.push('-t', String(seconds), '-an')
    if (extension === 'mp4') args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart')
    if (extension === 'webm') args.push('-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '42', '-deadline', 'good', '-cpu-used', '4')
  } else {
    args.push('-frames:v', '1', '-update', '1')
  }
  args.push(output)
  const result = spawnSync(ffmpeg, args, { stdio: 'inherit' })
  if (result.error || result.status !== 0) throw result.error || new Error(`ffmpeg failed for ${id}.${extension}`)
}

render('global', 'IMG-FAVICON', 512, 512, 'png')
render('global', 'IMG-OG', 1200, 630, 'png')
for (let i = 1; i <= 15; i++) {
  const n = String(i).padStart(2, '0')
  render('home', `IMG-S1-${n}`, 900, 1200, 'webp')
  render('home', `IMG-S2-${n}`, 1000, 1000, 'webp')
}
for (let i = 1; i <= 4; i++) render('home', `IMG-P${i}`, 1200, 750, 'webp')
for (let i = 1; i <= 8; i++) {
  render('projects', `IMG-W${i}`, 800, 500, 'webp')
  render('projects', `VID-W${i}`, 1280, 720, 'webp')
  render('projects', `VID-W${i}`, 1280, 720, 'mp4', 4)
}
for (let i = 1; i <= 5; i++) {
  render('home', `VID-R${i}`, 720, 1280, 'webp')
  render('home', `VID-R${i}`, 720, 1280, 'mp4', 3)
}
render('home', 'VID-HERO', 1280, 720, 'webp')
render('home', 'VID-HERO', 1280, 720, 'mp4', 8)
render('home', 'VID-HERO', 1280, 720, 'webm', 8)
render('home', 'VID-HERO-tall', 720, 1280, 'webp')
render('home', 'VID-HERO-tall', 720, 1280, 'mp4', 8)
render('home', 'VID-HERO-tall', 720, 1280, 'webm', 8)
render('home', 'VID-HERO-hd', 1920, 1080, 'webm', 8)

console.log('Generated labelled image and video placeholders in public/assets/global, home and projects.')
