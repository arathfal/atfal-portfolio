import { useSuspenseQueries } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { formatExperienceDate } from '@/components/experience/experience-date'
import { ProjectStatus } from '@/components/project/project-badges'
import {
  experiencesQuery,
  projectsQuery,
} from '@/integrations/tanstack-query/cms-queries'

const dateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export function DashboardPage() {
  const [{ data: projects }, { data: experiences }] = useSuspenseQueries({
    queries: [projectsQuery, experiencesQuery],
  })
  const active = projects.filter((project) => project.status).length
  const work = experiences.filter(
    (experience) => experience.type === 'work',
  ).length

  return (
    <main className="page-wrap py-10 text-ink">
      <h1 className="display-title mb-6 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
        Dashboard
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="island-shell p-6 [--panel-glow:var(--glow-primary)]">
          <h2 className="text-sm font-semibold text-ink-secondary">Projects</h2>
          <p className="display-title mt-2 mb-4 text-5xl leading-none tabular-nums">
            {projects.length}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-muted px-2.5 py-1 text-xs font-semibold text-primary">
              <span
                className="size-1.5 rounded-full bg-current"
                aria-hidden="true"
              />
              {active} active
            </span>
            <span className="rounded-full bg-ink/7 px-2.5 py-1 text-xs font-semibold">
              {projects.length - active} inactive
            </span>
          </p>
        </section>
        <section className="island-shell p-6 [--panel-glow:var(--glow-secondary)]">
          <h2 className="text-sm font-semibold text-ink-secondary">
            Experiences
          </h2>
          <p className="display-title mt-2 mb-4 text-5xl leading-none tabular-nums">
            {experiences.length}
          </p>
          <p className="flex flex-wrap gap-2 text-xs font-semibold text-ink-secondary">
            <span className="rounded-full bg-ink/7 px-2.5 py-1">
              {work} work
            </span>
            <span className="rounded-full bg-ink/7 px-2.5 py-1">
              {experiences.length - work} education
            </span>
          </p>
        </section>
        <section className="rounded-sm border border-border bg-panel">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold">Recent projects</h2>
            <Link to="/projects" className="text-sm font-semibold">
              View all projects
            </Link>
          </div>
          {projects.length ? (
            <ul className="divide-y divide-border">
              {projects.slice(0, 3).map((project) => (
                <li
                  key={project.id}
                  className="flex items-start justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold">{project.title}</p>
                    <time
                      className="text-xs text-ink-secondary"
                      dateTime={project.createdAt}
                    >
                      {dateFormat.format(new Date(project.createdAt))}
                    </time>
                  </div>
                  <ProjectStatus active={project.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-4 text-sm text-ink-secondary">
              No projects yet.
            </p>
          )}
        </section>
        <section className="rounded-sm border border-border bg-panel">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold">Recent experiences</h2>
            <Link to="/experiences" className="text-sm font-semibold">
              View all experiences
            </Link>
          </div>
          {experiences.length ? (
            <ul className="divide-y divide-border">
              {experiences.slice(0, 3).map((experience) => (
                <li
                  key={experience.id}
                  className="flex items-start justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold">{experience.role}</p>
                    <p className="text-xs text-ink-secondary">
                      {experience.company} <span aria-hidden="true">·</span>{' '}
                      <time dateTime={experience.startDate}>
                        {formatExperienceDate(experience.startDate)}
                      </time>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-sm bg-ink/7 px-2 py-1 text-xs text-ink-secondary capitalize">
                    {experience.type}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-4 text-sm text-ink-secondary">
              No experiences yet.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}
