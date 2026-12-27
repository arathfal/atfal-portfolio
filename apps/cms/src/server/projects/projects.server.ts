import '@tanstack/react-start/server-only'

import { notFound } from '@tanstack/react-router'
import { desc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db/index'
import { projects } from '@/db/schema'
import { toCMSProject, toPublicProject } from './project.mapper'
import { deleteCloudinaryImage } from '../uploads/cloudinary.server'
import type { ProjectInput } from './project.validation'

const featuredLimit = 3
const newestFeaturedFirst = [
  sql`${projects.featuredOrder} desc nulls last`,
  desc(projects.createdAt),
  desc(projects.id),
] as const

export async function listProjects(featured?: boolean) {
  if (featured) {
    const rows = await db
      .select()
      .from(projects)
      .where(eq(projects.featured, true))
      .orderBy(...newestFeaturedFirst)
      .limit(featuredLimit)
    return rows.reverse().map(toPublicProject)
  }
  const rows = await db
    .select()
    .from(projects)
    .orderBy(desc(projects.createdAt))
  return rows.map(toPublicProject)
}

export async function setProjectFeatured(id: number, featured: boolean) {
  await db.transaction(async (tx) => {
    // Serialize changes to the queue before reading its current order.
    await tx.execute(sql`lock table ${projects} in share row exclusive mode`)
    const [project] = await tx
      .select({ featured: projects.featured })
      .from(projects)
      .where(eq(projects.id, id))
    if (!project) throw notFound({ data: 'Project not found.' })

    if (project.featured !== featured) {
      await tx
        .update(projects)
        .set({
          featured,
          featuredOrder: featured
            ? sql`(select coalesce(max(featured_order), 0) + 1 from ${projects})`
            : null,
        })
        .where(eq(projects.id, id))
    }

    const overflow = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.featured, true))
      .orderBy(...newestFeaturedFirst)
      .offset(featuredLimit)
    if (overflow.length) {
      await tx
        .update(projects)
        .set({ featured: false, featuredOrder: null })
        .where(
          inArray(
            projects.id,
            overflow.map(({ id }) => id),
          ),
        )
    }
  })
}

export async function listCMSProjects() {
  const rows = await db
    .select()
    .from(projects)
    .orderBy(desc(projects.createdAt))
  return rows.map(toCMSProject)
}

export async function createProject(input: ProjectInput) {
  const [row] = await db
    .insert(projects)
    .values({
      ...input,
      techStack: JSON.stringify(input.techStack),
    })
    .returning()
  return toCMSProject(row)
}

export async function updateProject(id: number, input: ProjectInput) {
  return db
    .transaction(async (tx) => {
      const previous = (
        await tx
          .select()
          .from(projects)
          .where(eq(projects.id, id))
          .for('update')
      ).at(0)
      if (!previous) throw notFound({ data: 'Project not found.' })

      const [row] = await tx
        .update(projects)
        .set({
          ...input,
          techStack: JSON.stringify(input.techStack),
        })
        .where(eq(projects.id, id))
        .returning()
      return { row, previous }
    })
    .then(({ row, previous }) => {
      if (
        previous.thumbnailPublicId &&
        previous.thumbnailPublicId !== row.thumbnailPublicId
      ) {
        deleteCloudinaryImage(previous.thumbnailPublicId).catch((error) => {
          console.error('Failed to delete replaced Cloudinary image:', error)
        })
      }
      return toCMSProject(row)
    })
}

export async function deleteProject(id: number) {
  const row = (
    await db.delete(projects).where(eq(projects.id, id)).returning()
  ).at(0)
  if (!row) throw notFound({ data: 'Project not found.' })
  if (row.thumbnailPublicId) {
    deleteCloudinaryImage(row.thumbnailPublicId).catch((error) => {
      console.error('Failed to delete Cloudinary image:', error)
    })
  }
  return { success: true, id: row.id }
}
