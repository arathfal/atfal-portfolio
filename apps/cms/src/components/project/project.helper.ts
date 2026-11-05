import type { Project } from '@contracts'

export type CMSProject = Project & {
  thumbnailPublicId: string | null
  updatedAt: string
}

export function parseTechStackInput(value: FormDataEntryValue | null) {
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}
