import handler, { createServerEntry } from '@tanstack/react-start/server-entry'

const publicApiPaths = new Set(['/api/projects', '/api/career', '/api/health'])

export default createServerEntry({
  async fetch(request) {
    const response = await handler.fetch(request)
    const headers = new Headers(response.headers)
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    headers.set('X-Content-Type-Options', 'nosniff')
    headers.set('X-Frame-Options', 'DENY')
    if (!publicApiPaths.has(new URL(request.url).pathname)) {
      headers.set('Cache-Control', 'private, no-store')
      headers.delete('CDN-Cache-Control')
      headers.delete('Vercel-CDN-Cache-Control')
      headers.append('Vary', 'Cookie')
    }
    return new Response(response.body, {
      headers,
      status: response.status,
      statusText: response.statusText,
    })
  },
})
