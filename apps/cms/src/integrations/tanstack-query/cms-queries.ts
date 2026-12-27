import { queryOptions } from '@tanstack/react-query'
import { getCMSProjects } from '@/server/projects/projects.functions'
import { getCMSExperiences } from '@/server/experiences/experiences.functions'

export const projectsQuery = queryOptions({
  queryKey: ['projects'],
  queryFn: () => getCMSProjects(),
  staleTime: 15_000,
})

export const experiencesQuery = queryOptions({
  queryKey: ['experiences'],
  queryFn: () => getCMSExperiences(),
  staleTime: 15_000,
})
