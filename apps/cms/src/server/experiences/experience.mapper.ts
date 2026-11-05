import type { experiences } from '@/db/schema'

type ExperienceRow = typeof experiences.$inferSelect

export function toPublicExperience(experience: ExperienceRow) {
  return {
    id: experience.id,
    company: experience.company,
    logo: experience.logo,
    role: experience.role,
    startDate: experience.startDate.toISOString(),
    endDate: experience.endDate?.toISOString() ?? null,
    current: experience.endDate === null,
    description: experience.description,
    type: experience.type,
  }
}

export function toCMSExperience(experience: ExperienceRow) {
  return {
    ...toPublicExperience(experience),
    logoPublicId: experience.logoPublicId,
  }
}
