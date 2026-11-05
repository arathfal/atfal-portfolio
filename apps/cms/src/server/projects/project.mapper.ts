import type { projects } from '@/db/schema'
import type { Project } from '@contracts'

type ProjectSchema = typeof projects.$inferSelect

export function parseTechStack(techStack: string): string[] {
  try {
    const parsed: unknown = JSON.parse(techStack)
    if (
      Array.isArray(parsed) &&
      parsed.every((item) => typeof item === 'string')
    ) {
      return parsed
    }
  } catch {
    // Support legacy comma-separated values.
  }

  return techStack
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function toPublicProject(project: ProjectSchema): Project {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    thumbnail: project.thumbnail,
    techStack: parseTechStack(project.techStack),
    demoUrl: project.demoUrl,
    repoUrl: project.repoUrl,
    featured: project.featured,
    status: project.status,
    createdAt: project.createdAt.toISOString(),
  }
}

export function toCMSProject(project: ProjectSchema) {
  return {
    ...toPublicProject(project),
    thumbnailPublicId: project.thumbnailPublicId,
    updatedAt: project.updatedAt.toISOString(),
  }
}
