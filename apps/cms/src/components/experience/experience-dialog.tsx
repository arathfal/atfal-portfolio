import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { RecordDialog } from '@/components/ui/record-dialog'
import { experiencesQuery } from '@/integrations/tanstack-query/cms-queries'
import {
  createExperience,
  deleteExperience,
  updateExperience,
} from '@/server/experiences/experiences.functions'
import type { Experience } from '@/types'
import type { RecordSelection } from '@/components/ui/record-actions'
import { formatExperienceDate, parseExperienceDate } from './experience-date'

export type CMSExperience = Experience & { logoPublicId: string | null }

export function ExperienceDialog({
  selection,
  onClose,
}: {
  selection: RecordSelection<CMSExperience>
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { action, record } = selection
  const [current, setCurrent] = useState(record?.current ?? false)

  if (action === 'detail') {
    return (
      <RecordDialog title={record.role} onClose={onClose}>
        {record.logo && (
          <img
            src={record.logo}
            alt=""
            className="mb-4 size-16 rounded-sm object-contain"
          />
        )}
        <p className="font-semibold">{record.company}</p>
        <p className="mt-1 text-sm text-ink-secondary">
          <span className="capitalize">{record.type}</span> ·{' '}
          {formatExperienceDate(record.startDate)} –{' '}
          {record.endDate ? formatExperienceDate(record.endDate) : 'Present'}
        </p>
        <p className="mt-4 whitespace-pre-wrap">{record.description}</p>
      </RecordDialog>
    )
  }

  if (action === 'delete') {
    return (
      <RecordDialog
        title="Delete experience"
        submitLabel="Delete experience"
        submitVariant="danger"
        onClose={onClose}
        onSubmit={async () => {
          await deleteExperience({ data: record.id })
          void queryClient.invalidateQueries({
            queryKey: experiencesQuery.queryKey,
          })
        }}
      >
        <p>
          Delete{' '}
          <strong>
            {record.role} at {record.company}
          </strong>
          ? This cannot be undone.
        </p>
      </RecordDialog>
    )
  }

  return (
    <RecordDialog
      title={record ? 'Edit experience' : 'Add experience'}
      submitLabel={record ? 'Save changes' : 'Create experience'}
      onClose={onClose}
      onSubmit={async (form) => {
        const logo = String(form.get('logo')).trim() || null
        const startDate = parseExperienceDate(
          String(form.get('startDate')),
          'Start date',
        )
        const endDateText = String(form.get('endDate') ?? '').trim()
        const endDate =
          !current && endDateText
            ? parseExperienceDate(endDateText, 'End date')
            : null
        const input = {
          company: form.get('company'),
          role: form.get('role'),
          description: form.get('description'),
          type: form.get('type'),
          logo,
          logoPublicId: record?.logo === logo ? record.logoPublicId : null,
          current,
          startDate:
            record && startDate === record.startDate.slice(0, 10)
              ? record.startDate
              : startDate,
          endDate:
            record && endDate === record.endDate?.slice(0, 10)
              ? record.endDate
              : endDate,
        }

        if (record) await updateExperience({ data: { id: record.id, input } })
        else await createExperience({ data: input })
        void queryClient.invalidateQueries({
          queryKey: experiencesQuery.queryKey,
        })
      }}
    >
      <Input
        label="Company or school"
        name="company"
        required
        maxLength={160}
        defaultValue={record?.company}
      />
      <Input
        label="Role or qualification"
        name="role"
        required
        maxLength={160}
        defaultValue={record?.role}
      />
      <label className="theme-field text-sm font-semibold text-ink-secondary">
        Type
        <select
          className="theme-input"
          name="type"
          defaultValue={record?.type ?? 'work'}
        >
          <option value="work">Work</option>
          <option value="education">Education</option>
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Start date"
          name="startDate"
          required
          placeholder="DD MM YYYY"
          defaultValue={record ? formatExperienceDate(record.startDate) : ''}
        />
        <Input
          label="End date (leave blank if current)"
          name="endDate"
          placeholder="DD MM YYYY"
          disabled={current}
          defaultValue={
            record?.endDate ? formatExperienceDate(record.endDate) : ''
          }
        />
      </div>
      <Checkbox
        label="Current"
        name="current"
        checked={current}
        onChange={(event) => setCurrent(event.target.checked)}
      />
      <Input
        label="Logo URL"
        name="logo"
        type="url"
        defaultValue={record?.logo ?? ''}
      />
      <Input
        label="Description"
        name="description"
        big
        required
        maxLength={2000}
        defaultValue={record?.description}
      />
    </RecordDialog>
  )
}
