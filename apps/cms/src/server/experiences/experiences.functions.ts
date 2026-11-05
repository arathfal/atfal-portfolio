import { createServerFn } from '@tanstack/react-start'
import { setResponseHeaders } from '@tanstack/react-start/server'
import { requireSession } from '../auth/session.server'
import { loadData } from '../shared/load-data.server'
import { createPublicCacheHeaders } from '../shared/cache'
import { isRecord, validateId } from '../shared/validation'
import * as experiences from './experiences.server'
import { validateExperienceInput } from './experience.validation'

export const getExperiences = createServerFn({ method: 'GET' }).handler(() => {
  setResponseHeaders(createPublicCacheHeaders())
  return loadData('Loading public experiences', experiences.listExperiences)
})

export const getCMSExperiences = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireSession()
    return loadData('Loading experiences', experiences.listCMSExperiences)
  },
)

export const createExperience = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    const parsed = validateExperienceInput(input)
    if (!parsed.success) throw new Error(parsed.error)
    return parsed.data
  })
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Creating experience', () =>
      experiences.createExperience(data),
    )
  })

export const updateExperience = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (!isRecord(input)) throw new Error('Invalid request body.')
    const id = validateId(input.id)
    const parsed = validateExperienceInput(input.input)
    if (!parsed.success) throw new Error(parsed.error)
    return { id, input: parsed.data }
  })
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Updating experience', () =>
      experiences.updateExperience(data.id, data.input),
    )
  })

export const deleteExperience = createServerFn({ method: 'POST' })
  .validator(validateId)
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Deleting experience', () =>
      experiences.deleteExperience(data),
    )
  })
