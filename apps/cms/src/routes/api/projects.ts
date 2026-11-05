import { createFileRoute } from '@tanstack/react-router'

import { createPublicCacheHeaders } from '@/server/shared/cache'
import { listProjects } from '@/server/projects/projects.server'

export const Route = createFileRoute('/api/projects')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const featuredParam = new URL(request.url).searchParams.get(
            'featured',
          )

          if (featuredParam !== null && featuredParam !== 'true') {
            return Response.json(
              {
                error: 'Invalid featured query parameter. Use featured=true.',
              },
              { status: 400 },
            )
          }

          const projects = await listProjects(featuredParam === 'true')
          return Response.json(projects, {
            headers: createPublicCacheHeaders(),
          })
        } catch (error) {
          console.error('GET /api/projects failed:', error)
          return Response.json(
            { error: 'Failed to fetch projects.' },
            { status: 500 },
          )
        }
      },
    },
  },
})
