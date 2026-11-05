import ProjectManager from '@/components/project/project-manager'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/projects')({
  component: ProjectListPage,
})

function ProjectListPage() {
  return (
    <main className="page-wrap py-10">
      <ProjectManager />
    </main>
  )
}
