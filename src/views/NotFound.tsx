import Link from 'next/link'
import { global } from '@/data'

export function NotFound() {
  const notFound = global.notFound
  return (
    <div className="page wrap not-found">
      <p className="kicker">{notFound.kicker}</p>
      <h1 className="page-title">{notFound.title}</h1>
      <p className="lead">{notFound.body}</p>
      <div className="hero-ctas">
        <Link href="/" className="btn">
          {notFound.home}
        </Link>
        <Link href="/work" className="btn btn-ghost">
          {notFound.work}
        </Link>
      </div>
    </div>
  )
}
