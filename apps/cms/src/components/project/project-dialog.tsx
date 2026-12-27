import { useQueryClient } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { RecordDialog } from '@/components/ui/record-dialog'
import { projectsQuery } from '@/integrations/tanstack-query/cms-queries'
import {
  createProject,
  deleteProject,
  updateProject,
} from '@/server/projects/projects.functions'
import { ProjectStatus, ProjectTechStack } from './project-badges'
import { parseTechStackInput } from './project.helper'
import type { CMSProject } from './project.helper'
import type { RecordSelection } from '@/components/ui/record-actions'

export function ProjectDialog({
  selection,
  onClose,
}: {
  selection: RecordSelection<CMSProject>
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { action, record } = selection

  if (action === 'detail') {
    return (
      <RecordDialog title={record.title} onClose={onClose}>
        <img
          src={record.thumbnail}
          alt=""
          className="mb-4 max-h-52 w-full rounded-sm object-contain"
        />
        <p className="whitespace-pre-wrap">{record.description}</p>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="font-semibold">Tech stack</dt>
          <dd>
            <ProjectTechStack items={record.techStack} />
          </dd>
          <dt className="font-semibold">Status</dt>
          <dd>
            <ProjectStatus active={record.status} />
          </dd>
          <dt className="font-semibold">Featured</dt>
          <dd>{record.featured ? 'Yes' : 'No'}</dd>
          {record.demoUrl && (
            <>
              <dt className="font-semibold">Demo</dt>
              <dd>
                <a
                  className="underline"
                  href={record.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open demo
                </a>
              </dd>
            </>
          )}
          {record.repoUrl && (
            <>
              <dt className="font-semibold">Repository</dt>
              <dd>
                <a
                  className="underline"
                  href={record.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open repository
                </a>
              </dd>
            </>
          )}
        </dl>
      </RecordDialog>
    )
  }

  if (action === 'delete') {
    return (
      <RecordDialog
        title="Delete project"
        submitLabel="Delete project"
        submitVariant="danger"
        onClose={onClose}
        onSubmit={async () => {
          await deleteProject({ data: record.id })
          void queryClient.invalidateQueries({
            queryKey: projectsQuery.queryKey,
          })
        }}
      >
        <p>
          Delete <strong>{record.title}</strong>? This cannot be undone.
        </p>
      </RecordDialog>
    )
  }

  return (
    <RecordDialog
      title={record ? 'Edit project' : 'Add project'}
      submitLabel={record ? 'Save changes' : 'Create project'}
      onClose={onClose}
      onSubmit={async (form) => {
        const thumbnail = String(form.get('thumbnail')).trim()
        const techStack = form.get('techStack')
        const input = {
          title: form.get('title'),
          description: form.get('description'),
          thumbnail,
          thumbnailPublicId:
            record?.thumbnail === thumbnail ? record.thumbnailPublicId : null,
          techStack:
            record && techStack === record.techStack.join(', ')
              ? record.techStack
              : parseTechStackInput(techStack),
          demoUrl: form.get('demoUrl'),
          repoUrl: form.get('repoUrl'),
          featured: form.has('featured'),
          status: form.has('status'),
        }

        if (record) await updateProject({ data: { id: record.id, input } })
        else await createProject({ data: input })
        void queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey })
      }}
    >
      <Input
        label="Title"
        name="title"
        required
        maxLength={120}
        defaultValue={record?.title}
      />
      <Input
        label="Description"
        name="description"
        big
        required
        maxLength={2000}
        defaultValue={record?.description}
      />
      <Input
        label="Thumbnail URL or local path"
        name="thumbnail"
        required
        maxLength={1000}
        defaultValue={record?.thumbnail}
      />
      <Input
        label="Tech stack (comma-separated)"
        name="techStack"
        required
        defaultValue={record?.techStack.join(', ')}
      />
      <Input
        label="Demo URL"
        name="demoUrl"
        type="url"
        defaultValue={record?.demoUrl ?? ''}
      />
      <Input
        label="Repository URL"
        name="repoUrl"
        type="url"
        defaultValue={record?.repoUrl ?? ''}
      />
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="status"
            defaultChecked={record?.status ?? true}
          />{' '}
          Active
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={record?.featured}
          />{' '}
          Featured
        </label>
      </div>
    </RecordDialog>
  )
}
