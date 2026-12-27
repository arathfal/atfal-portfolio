import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ProjectDialog } from '@/components/project/project-dialog'
import ProjectList from '@/components/project/project-list'
import { Button } from '@/components/ui/button'
import { projectsQuery } from '@/integrations/tanstack-query/cms-queries'
import type { CMSProject } from '@/components/project/project.helper'
import type { RecordSelection } from '@/components/ui/record-actions'

export function ProjectsPage() {
  const { data } = useSuspenseQuery(projectsQuery)
  const [selection, setSelection] =
    useState<RecordSelection<CMSProject> | null>(null)

  return (
    <main className="page-wrap py-10">
      <p className="island-kicker mb-3">Portfolio Management</p>
      <h1 className="display-title mb-5 text-3xl leading-[1.02] font-bold tracking-tight text-ink sm:text-4xl">
        Projects
      </h1>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setSelection({ action: 'create' })}>
          Add Project
        </Button>
      </div>
      <ProjectList data={data} onAction={setSelection} />
      {selection && (
        <ProjectDialog
          selection={selection}
          onClose={() => setSelection(null)}
        />
      )}
    </main>
  )
}
