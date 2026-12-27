import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { mock, test } from 'node:test'
import { isNotFound } from '@tanstack/react-router'
import {
  createSession,
  verifySession,
  verifyCredentials,
  CMS_SESSION_DURATION_SECONDS,
} from './auth/session.server'
import {
  parseTechStack,
  toPublicProject,
  toCMSProject,
} from './projects/project.mapper'
import { toPublicExperience } from './experiences/experience.mapper'
import { validateProjectInput } from './projects/project.validation'
import { validateExperienceInput } from './experiences/experience.validation'
import {
  formatExperienceDate,
  parseExperienceDate,
} from '@/components/experience/experience-date'

test('public project query follows reference filtering; missing deletes return not-found', async () => {
  process.env.DATABASE_URL = 'postgresql://offline:offline@127.0.0.1:1/offline'
  const { db } = await import('@/db/index')
  const { listProjects, deleteProject } =
    await import('./projects/projects.server')
  const { deleteExperience } = await import('./experiences/experiences.server')
  const queries: string[] = []
  const query = mock.method(
    db.$client,
    'query',
    async (config: { text: string }) => {
      queries.push(config.text)
      return { rows: [] }
    },
  )
  try {
    assert.deepEqual(await listProjects(), [])
    assert.equal(queries[0].includes(' where '), false)
    assert.deepEqual(await listProjects(true), [])
    assert.match(queries[1], /where "projects"\."featured" =/)
    assert.equal(queries[1].includes('"status" ='), false)
    await assert.rejects(() => deleteProject(1), isNotFound)
    await assert.rejects(() => deleteExperience(1), isNotFound)
  } finally {
    query.mock.restore()
  }
})

test('session signatures, expiry, and credentials are enforced', async () => {
  process.env.CMS_SESSION_SECRET = 'a-test-secret-with-at-least-32-characters'
  process.env.CMS_USERNAME = 'cms-test'
  process.env.CMS_PASSWORD = 'test-only-password'
  const token = await createSession('cms-test')
  const session = await verifySession(token)
  assert.equal(session?.sub, 'cms-test')
  assert.ok(session.exp > Date.now() / 1000)
  assert.ok(session.exp <= Date.now() / 1000 + CMS_SESSION_DURATION_SECONDS)
  assert.equal(await verifySession(`${token}tampered`), null)
  assert.equal(await verifySession(undefined), null)
  assert.equal(await verifySession('bad.payload.extra'), null)
  const expiredPayload = Buffer.from(
    JSON.stringify({ sub: 'cms-test', exp: 1 }),
  ).toString('base64url')
  const signature = createHmac('sha256', process.env.CMS_SESSION_SECRET)
    .update(expiredPayload)
    .digest('base64url')
  assert.equal(await verifySession(`${expiredPayload}.${signature}`), null)
  assert.equal(verifyCredentials('cms-test', 'test-only-password'), true)
  assert.equal(verifyCredentials('cms-test', 'incorrect'), false)
  delete process.env.CMS_USERNAME
  assert.equal(verifyCredentials('', 'test-only-password'), false)
})

test('project DTO preserves creation time and excludes private metadata', () => {
  const row = {
    id: 1,
    title: 'Project',
    description: 'Description',
    thumbnail: '/image.png',
    thumbnailPublicId: 'portfolio/projects/image',
    techStack: '["TypeScript"]',
    demoUrl: null,
    repoUrl: null,
    featured: false,
    featuredOrder: null,
    status: false,
    createdAt: new Date('2025-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  }
  const result = toPublicProject(row)
  assert.equal(result.createdAt, row.createdAt.toISOString())
  assert.equal(result.status, false)
  assert.deepEqual(result.techStack, ['TypeScript'])
  assert.equal('thumbnailPublicId' in result, false)
  assert.equal('updatedAt' in result, false)
  assert.equal(toCMSProject(row).thumbnailPublicId, row.thumbnailPublicId)
  assert.equal(toCMSProject(row).updatedAt, row.updatedAt.toISOString())
  assert.deepEqual(parseTechStack(' TypeScript, React, '), [
    'TypeScript',
    'React',
  ])
})

test('experience DTO serializes dates and current status without private metadata', () => {
  const row = {
    id: 1,
    company: 'Company',
    logo: null,
    logoPublicId: 'private-id',
    role: 'Developer',
    startDate: new Date('2025-01-01T00:00:00Z'),
    endDate: null,
    description: 'Description',
    type: 'work' as const,
  }
  const result = toPublicExperience(row)
  assert.equal(result.startDate, row.startDate.toISOString())
  assert.equal(result.endDate, null)
  assert.equal(result.current, true)
  assert.equal('logoPublicId' in result, false)
  assert.equal(
    toPublicExperience({ ...row, endDate: new Date() }).current,
    false,
  )
})

test('project writes reject invalid external payloads and normalize accepted fields', () => {
  const input = {
    title: ' Project ',
    description: ' Description ',
    thumbnail: '/image.png',
    techStack: [' TypeScript '],
    status: true,
  }
  const parsed = validateProjectInput(input)
  assert.ok(parsed.success)
  assert.equal(parsed.data.title, 'Project')
  assert.deepEqual(parsed.data.techStack, ['TypeScript'])
  const legacy = validateProjectInput({ ...input, featured: true })
  assert.ok(legacy.success)
  assert.equal('featured' in legacy.data, false)
  for (const invalid of [
    null,
    [],
    { ...input, status: 'true' },
    { ...input, techStack: [] },
    { ...input, demoUrl: 'javascript:alert(1)' },
  ]) {
    assert.equal(validateProjectInput(invalid).success, false)
  }
})

test('experience writes reject invalid dates and normalize current employment', () => {
  const input = {
    company: 'Company',
    role: 'Role',
    description: 'Description',
    type: 'work',
    startDate: '2025-01-01',
    endDate: '2024-01-01',
  }
  assert.equal(validateExperienceInput(input).success, false)
  assert.equal(
    validateExperienceInput({ ...input, startDate: 'invalid' }).success,
    false,
  )
  assert.equal(
    validateExperienceInput({ ...input, type: 'other' }).success,
    false,
  )
  const parsed = validateExperienceInput({ ...input, current: true })
  assert.ok(parsed.success)
  assert.equal(parsed.data.endDate, null)
  assert.ok(parsed.data.startDate instanceof Date)
})

test('experience date fields use DD MM YYYY and reject impossible dates', () => {
  assert.equal(formatExperienceDate('2024-02-29T00:00:00.000Z'), '29 02 2024')
  assert.equal(parseExperienceDate('29 02 2024', 'Start date'), '2024-02-29')
  assert.throws(
    () => parseExperienceDate('29 02 2025', 'Start date'),
    /DD MM YYYY/,
  )
})
