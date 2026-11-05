import '@tanstack/react-start/server-only'

import { notFound } from '@tanstack/react-router'
import { desc, eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { experiences } from '@/db/schema'
import { toCMSExperience, toPublicExperience } from './experience.mapper'
import { deleteCloudinaryImage } from '../uploads/cloudinary.server'
import type { ExperienceInput } from './experience.validation'

export async function listExperiences() {
  const rows = await db
    .select()
    .from(experiences)
    .orderBy(desc(experiences.startDate), desc(experiences.id))
  return rows.map(toPublicExperience)
}

export async function listCMSExperiences() {
  const rows = await db
    .select()
    .from(experiences)
    .orderBy(desc(experiences.startDate), desc(experiences.id))
  return rows.map(toCMSExperience)
}

export async function createExperience(input: ExperienceInput) {
  const [row] = await db.insert(experiences).values(input).returning()
  return toCMSExperience(row)
}

export async function updateExperience(id: number, input: ExperienceInput) {
  const result = await db.transaction(async (tx) => {
    const previous = (
      await tx
        .select()
        .from(experiences)
        .where(eq(experiences.id, id))
        .for('update')
    ).at(0)
    if (!previous) throw notFound({ data: 'Experience not found.' })
    const [row] = await tx
      .update(experiences)
      .set(input)
      .where(eq(experiences.id, id))
      .returning()
    return { row, previous }
  })
  const { row, previous } = result
  if (previous.logoPublicId && previous.logoPublicId !== row.logoPublicId) {
    deleteCloudinaryImage(previous.logoPublicId).catch((error) => {
      console.error('Failed to delete replaced career logo:', error)
    })
  }
  return toCMSExperience(row)
}

export async function deleteExperience(id: number) {
  const row = (
    await db.delete(experiences).where(eq(experiences.id, id)).returning()
  ).at(0)
  if (!row) throw notFound({ data: 'Experience not found.' })
  if (row.logoPublicId) {
    deleteCloudinaryImage(row.logoPublicId).catch((error) => {
      console.error('Failed to delete career logo:', error)
    })
  }
  return { success: true, id: row.id }
}
