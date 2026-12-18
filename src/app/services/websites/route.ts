export function GET() {
  return new Response(null, { status: 301, headers: { location: '/services/marketing', 'cache-control': 'no-store' } })
}
