import { createServerFn } from '@tanstack/react-start'
import {
  setResponseHeaders,
  setResponseStatus,
} from '@tanstack/react-start/server'
import {
  createSession,
  hasSession,
  setSessionCookie,
  clearSessionCookie,
  verifyCredentials,
} from './session.server'
import { isRecord } from '../shared/validation'

export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    setResponseHeaders(new Headers({ 'Cache-Control': 'private, no-store' }))
    return { authenticated: await hasSession() }
  },
)

export const login = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (
      !isRecord(input) ||
      typeof input.username !== 'string' ||
      typeof input.password !== 'string'
    ) {
      throw new Error('Invalid credentials.')
    }
    return { username: input.username, password: input.password }
  })
  .handler(async ({ data }) => {
    setResponseHeaders(new Headers({ 'Cache-Control': 'private, no-store' }))
    if (!verifyCredentials(data.username, data.password)) {
      setResponseStatus(401)
      return { success: false }
    }
    setSessionCookie(await createSession(data.username))
    return { success: true }
  })

export const logout = createServerFn({ method: 'POST' }).handler(() => {
  setResponseHeaders(new Headers({ 'Cache-Control': 'private, no-store' }))
  clearSessionCookie()
  return { success: true }
})
