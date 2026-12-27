import { Button } from './button'

const actions = [
  {
    action: 'detail',
    label: 'View details for',
    path: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  },
  {
    action: 'edit',
    label: 'Edit',
    path: 'm14 6 4 4 M4 20l4-.8L20 7.2a1.4 1.4 0 0 0 0-2l-1.2-1.2a1.4 1.4 0 0 0-2 0L4.8 16 4 20Z',
  },
  {
    action: 'delete',
    label: 'Delete',
    path: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 10v7 M14 10v7',
  },
] as const

type RecordAction = (typeof actions)[number]['action']

export type RecordSelection<T> =
  { action: 'create'; record?: undefined } | { action: RecordAction; record: T }

export function RecordActions({
  name,
  onAction,
}: {
  name: string
  onAction: (action: RecordAction) => void
}) {
  return (
    <div className="flex gap-1.5">
      {actions.map(({ action, label, path }) => (
        <Button
          key={action}
          variant="secondary"
          className="h-8! w-8 shrink-0 p-0!"
          aria-label={`${label} ${name}`}
          title={label === 'View details for' ? 'Details' : label}
          onClick={() => onAction(action)}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} />
          </svg>
        </Button>
      ))}
    </div>
  )
}
