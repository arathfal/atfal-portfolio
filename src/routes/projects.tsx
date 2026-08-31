import { useSuspenseQuery } from "@tanstack/react-query";
import { FolderOpen } from "lucide-react";
import { createFileRoute, redirect } from "@tanstack/react-router";

import { ProjectManager } from "@/components/admin/project-manager";
import { AdminLayout } from "@/components/layout/admin-layout";
import { PublicLayout } from "@/components/layout/public-layout";
import { ProjectCard } from "@/components/sections/project-card";
import { RoutePending } from "@/components/ui/route-pending";
import { adminProjectsQueryOptions, projectsQueryOptions } from "@/lib/queries";
import { siteUrl } from "@/lib/site";

export const Route = createFileRoute("/projects")({
  loader: async ({ context }) => {
    if (context.surface === "admin") {
      if (!context.authenticated) throw redirect({ to: "/login" });
      await context.queryClient.ensureQueryData(adminProjectsQueryOptions);
    } else {
      await context.queryClient.ensureQueryData(projectsQueryOptions());
    }

    return { surface: context.surface };
  },
  head: ({ loaderData }) =>
    loaderData?.surface === "admin"
      ? {
          meta: [
            { title: "Projects | Aradea Atfal Admin" },
            { name: "robots", content: "noindex, nofollow" },
          ],
        }
      : {
          meta: [
            { title: "Projects | Aradea Atfal" },
            {
              name: "description",
              content:
                "A selection of fullstack projects spanning commerce, analytics, collaboration, travel, and fintech.",
            },
            { property: "og:title", content: "Projects | Aradea Atfal" },
            {
              property: "og:description",
              content:
                "Selected fullstack work spanning commerce, analytics, collaboration, travel, and fintech.",
            },
            { property: "og:url", content: `${siteUrl}/projects` },
          ],
          links: [{ rel: "canonical", href: `${siteUrl}/projects` }],
        },
  pendingComponent: () => <RoutePending label="Loading projects" />,
  component: ProjectsRoute,
});

function ProjectsRoute() {
  const { surface } = Route.useLoaderData();
  return surface === "admin" ? <AdminProjects /> : <PublicProjects />;
}

function AdminProjects() {
  const { data: projects } = useSuspenseQuery(adminProjectsQueryOptions);

  return (
    <AdminLayout>
      <p className="text-sm font-semibold text-primary">Content</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Projects</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Tambah, ubah, dan hapus project yang tampil di website publik.
      </p>
      <ProjectManager projects={projects} />
    </AdminLayout>
  );
}

function PublicProjects() {
  const { data: projects } = useSuspenseQuery(projectsQueryOptions());

  return (
    <PublicLayout>
      <main className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <p className="mb-4 font-display text-xs tracking-[0.24em] text-primary uppercase">
            Selected Work
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Products built with purpose.
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            A mix of product interfaces, experiments, and systems where
            fullstack engineering, led by deep frontend craft, solves a real
            user problem.
          </p>
        </div>

        {projects.length > 0 ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-12 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface p-8 text-center">
            <FolderOpen
              aria-hidden="true"
              className="size-10 text-muted-foreground"
            />
            <h2 className="mt-4 text-xl font-semibold">No projects yet</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              New work is being prepared. Please check back soon.
            </p>
          </div>
        )}
      </main>
    </PublicLayout>
  );
}
