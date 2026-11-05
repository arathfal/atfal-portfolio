import '@tanstack/react-start/server-only'

import { notFound } from '@tanstack/react-router'
import { desc, eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { projects } from '@/db/schema'
import { toCMSProject, toPublicProject } from './project.mapper'
import { deleteCloudinaryImage } from '../uploads/cloudinary.server'
import type { ProjectInput } from './project.validation'

export async function listProjects(featured?: boolean) {
  const rows = await db
    .select()
    .from(projects)
    .where(featured ? eq(projects.featured, true) : undefined)
    .orderBy(desc(projects.createdAt))
  return rows.map(toPublicProject)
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
