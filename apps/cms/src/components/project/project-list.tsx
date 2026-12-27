import { useMemo } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectsQuery } from '@/integrations/tanstack-query/cms-queries'
import { setProjectFeatured } from '@/server/projects/projects.functions'
import { createTableColumnHelper, DataTable } from '../ui/table'
import { RecordActions } from '../ui/record-actions'
import { ProjectStatus, ProjectTechStack } from './project-badges'
import type { RecordSelection } from '../ui/record-actions'
import type { CMSProject } from './project.helper'

const columnHelper = createTableColumnHelper<CMSProject>()

const projectColumns = columnHelper.columns([
  columnHelper.accessor('description', { header: 'Description', size: 270 }),
  columnHelper.accessor('techStack', {
    header: 'Tech Stack',
    size: 120,
    cell: (info) => <ProjectTechStack items={info.getValue()} />,
  }),
  columnHelper.display({
    id: 'links',
    header: 'Links',
    size: 20,
    cell: (info) => {
      const { demoUrl, repoUrl } = info.row.original

      return (
        <div className="flex items-center gap-2">
          {demoUrl && (
            <a href={demoUrl} target="_blank" rel="noopener noreferrer">
              Demo
            </a>
          )}

          {repoUrl && (
            <a href={repoUrl} target="_blank" rel="noopener noreferrer">
              Repository
            </a>
          )}
        </div>
      )
    },
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    size: 105,
    cell: (info) => <ProjectStatus active={info.getValue()} />,
  }),
])

interface IProjectListProps {
  data: CMSProject[]
  onAction: (selection: RecordSelection<CMSProject>) => void
}

export default function ProjectList({ data, onAction }: IProjectListProps) {
  const queryClient = useQueryClient()
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (project: CMSProject) =>
      setProjectFeatured({
        data: { id: project.id, featured: !project.featured },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey }),
  })
  const columns = useMemo(
    () => [
      columnHelper.accessor('title', {
        header: 'Title',
        size: 140,
        cell: ({ row: { original } }) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Featured: ${original.title}`}
              aria-pressed={original.featured}
              title={
                original.featured ? 'Remove from featured' : 'Add to featured'
              }
              disabled={isPending}
              onClick={() => mutate(original)}
              className="grid size-9 shrink-0 place-items-center rounded-sm text-lg text-ink-muted hover:bg-primary-muted disabled:opacity-60 aria-pressed:text-lemon"
            >
              <span aria-hidden="true">{original.featured ? '★' : '☆'}</span>
            </button>
            <span>{original.title}</span>
          </div>
        ),
      }),
      ...projectColumns,
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        size: 132,
        cell: ({ row: { original } }) => (
          <RecordActions
            name={original.title}
            onAction={(action) => onAction({ action, record: original })}
          />
        ),
      }),
    ],
    [isPending, mutate, onAction],
  )

  return (
    <>
      {isError && (
        <p role="alert" className="mb-3 text-sm text-ruby">
          Could not update featured projects. Please try again.
        </p>
      )}
      <DataTable
        columns={columns}
        data={data}
        getRowId={(row) => String(row.id)}
        emptyMessage="No projects yet."
      />
    </>
  )
}
