import { createTableColumnHelper, DataTable } from '../ui/table'
import type { CMSProject } from './project.helper'

const columnHelper = createTableColumnHelper<CMSProject>()

const columns = columnHelper.columns([
  columnHelper.accessor('title', { header: 'Title' }),
  columnHelper.accessor('description', { header: 'Description' }),
  columnHelper.accessor('techStack', { header: 'Tech Stacl' }),
])

interface IProjectListProps {
  data: CMSProject[]
}

export default function ProjectList({ data }: IProjectListProps) {
  return (
    <DataTable
      columns={columns}
      data={data}
      getRowId={(row) => row.title}
      onRowClick={(row) => console.log(row)}
    />
  )
}
