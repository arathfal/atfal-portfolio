import { useMemo, useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ExperienceDialog } from '@/components/experience/experience-dialog'
import { formatExperienceDate } from '@/components/experience/experience-date'
import { Button } from '@/components/ui/button'
import { RecordActions } from '@/components/ui/record-actions'
import { createTableColumnHelper, DataTable } from '@/components/ui/table'
import { experiencesQuery } from '@/integrations/tanstack-query/cms-queries'
import type { CMSExperience } from '@/components/experience/experience-dialog'
import type { RecordSelection } from '@/components/ui/record-actions'

const columnHelper = createTableColumnHelper<CMSExperience>()
const experienceColumns = columnHelper.columns([
  columnHelper.accessor('company', { header: 'Company / School', size: 150 }),
  columnHelper.accessor('role', { header: 'Role / Qualification', size: 150 }),
  columnHelper.accessor('type', {
    header: 'Type',
    size: 90,
    cell: (info) => <span className="capitalize">{info.getValue()}</span>,
  }),
  columnHelper.display({
    id: 'dates',
    header: 'Dates',
    size: 190,
    cell: ({ row: { original } }) => (
      <span>
        {formatExperienceDate(original.startDate)} –{' '}
        {original.endDate ? formatExperienceDate(original.endDate) : 'Present'}
      </span>
    ),
  }),
])

export function ExperiencesPage() {
  const { data } = useSuspenseQuery(experiencesQuery)
  const [selection, setSelection] =
    useState<RecordSelection<CMSExperience> | null>(null)
  const columns = useMemo(
    () => [
      ...experienceColumns,
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        size: 132,
        cell: ({ row: { original } }) => (
          <RecordActions
            name={`${original.role} at ${original.company}`}
            onAction={(action) => setSelection({ action, record: original })}
          />
        ),
      }),
    ],
    [],
  )

  return (
    <main className="page-wrap py-10">
      <p className="island-kicker mb-3">Portfolio Management</p>
      <h1 className="display-title mb-5 text-3xl leading-[1.02] font-bold tracking-tight text-ink sm:text-4xl">
        Experiences
      </h1>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setSelection({ action: 'create' })}>
          Add Experience
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={data}
        getRowId={(row) => String(row.id)}
        emptyMessage="No experiences yet."
      />
      {selection && (
        <ExperienceDialog
          selection={selection}
          onClose={() => setSelection(null)}
        />
      )}
    </main>
  )
}
