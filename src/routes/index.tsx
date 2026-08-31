import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, redirect } from "@tanstack/react-router";

import { AdminLayout } from "@/components/layout/admin-layout";
import { PublicLayout } from "@/components/layout/public-layout";
import {
  AboutSection,
  HeroSection,
  SkillsSection,
} from "@/components/sections/home-sections";
import { RoutePending } from "@/components/ui/route-pending";
import {
  adminExperiencesQueryOptions,
  adminProjectsQueryOptions,
} from "@/lib/queries";
import { siteUrl } from "@/lib/site";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    if (context.surface === "admin") {
      if (!context.authenticated) throw redirect({ to: "/login" });
      await Promise.all([
        context.queryClient.ensureQueryData(adminProjectsQueryOptions),
        context.queryClient.ensureQueryData(adminExperiencesQueryOptions),
      ]);
    }

    return { surface: context.surface };
  },
  head: ({ loaderData }) =>
    loaderData?.surface === "admin"
      ? {
          meta: [
            { title: "Admin | Aradea Atfal Admin" },
            { name: "robots", content: "noindex, nofollow" },
          ],
        }
      : {
          meta: [
            { title: "Home | Aradea Atfal" },
            {
              name: "description",
              content:
                "Aradea Atfal is a fullstack developer with deep frontend expertise, creating accessible, responsive, and performant digital experiences.",
            },
            {
              property: "og:title",
              content: "Aradea Atfal — Fullstack Developer",
            },
            {
              property: "og:description",
              content:
                "Accessible interfaces, thoughtful interaction, and dependable fullstack engineering with deep frontend expertise.",
            },
            { property: "og:url", content: siteUrl },
          ],
          links: [{ rel: "canonical", href: siteUrl }],
        },
  pendingComponent: () => <RoutePending label="Loading home page" />,
  component: HomeRoute,
});

function HomeRoute() {
  const { surface } = Route.useLoaderData();
  return surface === "admin" ? <AdminDashboard /> : <PublicHome />;
}

function PublicHome() {
  return (
    <PublicLayout>
      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
      </main>
    </PublicLayout>
  );
}

function AdminDashboard() {
  const { data: projects } = useSuspenseQuery(adminProjectsQueryOptions);
  const { data: experiences } = useSuspenseQuery(adminExperiencesQueryOptions);

  return (
    <AdminLayout>
      <p className="text-sm font-semibold text-primary">Dashboard</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Portfolio content at a glance.
      </h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Link
          to="/projects"
          className="rounded-3xl border border-border bg-surface p-7 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <p className="text-sm text-muted-foreground">Projects</p>
          <p className="mt-2 text-4xl font-bold">{projects.length}</p>
          <p className="mt-4 text-sm font-medium text-primary">
            Kelola projects →
          </p>
        </Link>
        <Link
          to="/career"
          className="rounded-3xl border border-border bg-surface p-7 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <p className="text-sm text-muted-foreground">Career entries</p>
          <p className="mt-2 text-4xl font-bold">{experiences.length}</p>
          <p className="mt-4 text-sm font-medium text-primary">
            Kelola career →
          </p>
        </Link>
      </div>
    </AdminLayout>
  );
}
