import { createFileRoute } from '@tanstack/react-router'

import { createPublicCacheHeaders } from '@/server/shared/cache'
import { listExperiences } from '@/server/experiences/experiences.server'

export const Route = createFileRoute('/api/career')({
  server: {
    handlers: {
      GET: async () => {
        try {
          return Response.json(await listExperiences(), {
            headers: createPublicCacheHeaders(),
          })
        } catch (error) {
          console.error('GET /api/career failed:', error)
          return Response.json(
            { error: 'Failed to fetch career experiences.' },
            { status: 500 },
          )
        }
      },
    },
  },
})
