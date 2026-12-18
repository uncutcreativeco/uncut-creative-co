import { StructuredData } from '@/lib/metadata'
import { Home } from '@/views/Home'

export default function HomePage() {
  return (
    <>
      <StructuredData path="/" />
      <Home />
    </>
  )
}
