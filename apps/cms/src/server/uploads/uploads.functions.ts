import { createServerFn } from '@tanstack/react-start'
import { requireSession } from '../auth/session.server'
import { loadData } from '../shared/load-data.server'
import { createUploadSignature } from './cloudinary.server'

export const getUploadSignature = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (input !== 'projects' && input !== 'career')
      throw new Error('Invalid upload target.')
    return input
  })
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Creating upload signature', async () =>
      createUploadSignature(data),
    )
  })
