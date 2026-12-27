import cn from '@repo/utils/cn'

export function ProjectStatus({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold',
        active
          ? 'bg-primary-muted text-primary'
          : 'bg-ink/7 text-ink-secondary',
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

export function ProjectTechStack({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className="rounded-sm border border-border bg-ink/4 px-2 py-0.5 text-xs text-ink-secondary"
        >
          {item}
        </span>
      ))}
    </div>
  )
}
