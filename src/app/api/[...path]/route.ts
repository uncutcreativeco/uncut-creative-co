import content from '@/data/contact.json'

function notFound() {
  return Response.json(
    { error: content.api.errors.notFound },
    { status: 404, headers: { 'cache-control': 'no-store' } },
  )
}

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE, notFound as OPTIONS, notFound as HEAD }
