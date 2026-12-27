import { useMemo } from 'react'
import { createTableColumnHelper, DataTable } from '../ui/table'
import { RecordActions } from '../ui/record-actions'
import { ProjectStatus, ProjectTechStack } from './project-badges'
import type { RecordSelection } from '../ui/record-actions'
import type { CMSProject } from './project.helper'

const columnHelper = createTableColumnHelper<CMSProject>()

const projectColumns = columnHelper.columns([
  columnHelper.accessor('title', {
    header: 'Title',
    size: 100,
    cell: (info) => <p className="inline-block shrink-0">{info.getValue()}</p>,
  }),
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
  const columns = useMemo(
    () => [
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
    [onAction],
  )

  return (
    <DataTable
      columns={columns}
      data={data}
      getRowId={(row) => String(row.id)}
      emptyMessage="No projects yet."
    />
  )
}
