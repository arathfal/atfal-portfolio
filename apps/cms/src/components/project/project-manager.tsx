import { useSuspenseQuery } from '@tanstack/react-query'
import { getCMSProjects } from '@/server/projects/projects.functions'
import ProjectList from './project-list'

export default function ProjectManager() {
  const { data } = useSuspenseQuery({
    queryKey: ['projects'],
    queryFn: () => getCMSProjects(),
    staleTime: 15_000,
  })

  return <ProjectList data={[]} />
}
