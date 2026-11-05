import '@tanstack/react-start/server-only'

import {
  deleteCookie,
  getCookie,
  setCookie,
  setResponseHeaders,
  setResponseStatus,
} from '@tanstack/react-start/server'

export const CMS_SESSION_COOKIE = 'portfolio_cms_session'
export const CMS_SESSION_DURATION_SECONDS = 60 * 60 * 8

type SessionPayload = {
  exp: number
  sub: string
}

function toBase64Url(value: Uint8Array | string): string {
  const bytes =
    typeof value === 'string' ? new TextEncoder().encode(value) : value
  let binary = ''

  for (const byte of bytes) binary += String.fromCharCode(byte)

  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/')
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const binary = atob(padded)

  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

async function sign(value: string): Promise<string> {
  const secret = process.env.CMS_SESSION_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('CMS_SESSION_SECRET must contain at least 32 characters.')
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(value),
  )

  return toBase64Url(new Uint8Array(signature))
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftBytes = new TextEncoder().encode(left)
  const rightBytes = new TextEncoder().encode(right)
  const length = Math.max(leftBytes.length, rightBytes.length)
  let mismatch = leftBytes.length ^ rightBytes.length

  for (let index = 0; index < length; index += 1) {
    mismatch |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0)
  }

  return mismatch === 0
}

export async function createSession(username: string): Promise<string> {
  const payload = toBase64Url(
    JSON.stringify({
      sub: username,
      exp: Math.floor(Date.now() / 1000) + CMS_SESSION_DURATION_SECONDS,
    } satisfies SessionPayload),
  )

  return `${payload}.${await sign(payload)}`
}

export async function verifySession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null

  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra) return null

  try {
    const expectedSignature = await sign(payload)
    if (!constantTimeEqual(signature, expectedSignature)) return null

    const parsed = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as Partial<SessionPayload>

    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null
    }

    return parsed as SessionPayload
  } catch {
    return null
  }
}

export async function hasSession(): Promise<boolean> {
  return Boolean(await verifySession(getCookie(CMS_SESSION_COOKIE)))
}

export function setSessionCookie(token: string): void {
  setCookie(CMS_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: CMS_SESSION_DURATION_SECONDS,
  })
}

export function clearSessionCookie(): void {
  deleteCookie(CMS_SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  })
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUsername = process.env.CMS_USERNAME ?? ''
  const expectedPassword = process.env.CMS_PASSWORD ?? ''

  return (
    expectedUsername.length > 0 &&
    expectedPassword.length > 0 &&
    constantTimeEqual(username, expectedUsername) &&
    constantTimeEqual(password, expectedPassword)
  )
}

export async function requireSession(): Promise<void> {
  setResponseHeaders(new Headers({ 'Cache-Control': 'private, no-store' }))
  if (!(await hasSession())) {
    setResponseStatus(401)
    throw new Error('Unauthorized.')
  }
}
