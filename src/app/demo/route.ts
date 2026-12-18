export function GET() {
  return new Response(null, { status: 301, headers: { location: '/', 'cache-control': 'no-store' } })
}
