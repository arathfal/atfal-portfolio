import { createServerFn } from '@tanstack/react-start'
import { setResponseHeaders } from '@tanstack/react-start/server'
import { requireSession } from '../auth/session.server'
import { loadData } from '../shared/load-data.server'
import { createPublicCacheHeaders } from '../shared/cache'
import { isRecord, validateId } from '../shared/validation'
import * as projects from './projects.server'
import { validateProjectInput } from './project.validation'

export const getProjects = createServerFn({ method: 'GET' })
  .validator((data: unknown) => {
    if (
      !isRecord(data) ||
      (data.featured !== undefined && typeof data.featured !== 'boolean')
    ) {
      throw new Error('Invalid featured parameter.')
    }
    return { featured: data.featured === true }
  })
  .handler(({ data }) => {
    setResponseHeaders(createPublicCacheHeaders())
    return loadData('Loading public projects', () =>
      projects.listProjects(data.featured),
    )
  })

export const getCMSProjects = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireSession()
    return loadData('Loading projects', projects.listCMSProjects)
  },
)

export const createProject = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    const parsed = validateProjectInput(input)
    if (!parsed.success) throw new Error(parsed.error)
    return parsed.data
  })
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Creating project', () => projects.createProject(data))
  })

export const updateProject = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (!isRecord(input)) throw new Error('Invalid request body.')
    const id = validateId(input.id)
    const parsed = validateProjectInput(input.input)
    if (!parsed.success) throw new Error(parsed.error)
    return { id, input: parsed.data }
  })
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Updating project', () =>
      projects.updateProject(data.id, data.input),
    )
  })

export const deleteProject = createServerFn({ method: 'POST' })
  .validator(validateId)
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Deleting project', () => projects.deleteProject(data))
  })

export const setProjectFeatured = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (!isRecord(input) || typeof input.featured !== 'boolean') {
      throw new Error('Featured must be a boolean.')
    }
    return { id: validateId(input.id), featured: input.featured }
  })
  .handler(async ({ data }) => {
    await requireSession()
    return loadData('Updating featured projects', () =>
      projects.setProjectFeatured(data.id, data.featured),
    )
  })
