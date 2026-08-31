import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Milestone } from "lucide-react";

import { CareerManager } from "@/components/admin/career-manager";
import { AdminLayout } from "@/components/layout/admin-layout";
import { PublicLayout } from "@/components/layout/public-layout";
import { CareerTimeline } from "@/components/sections/career-timeline";
import { RoutePending } from "@/components/ui/route-pending";
import {
  adminExperiencesQueryOptions,
  experiencesQueryOptions,
} from "@/lib/queries";
import { siteUrl } from "@/lib/site";

export const Route = createFileRoute("/career")({
  loader: async ({ context }) => {
    if (context.surface === "admin") {
      if (!context.authenticated) throw redirect({ to: "/login" });
      await context.queryClient.ensureQueryData(adminExperiencesQueryOptions);
    } else {
      await context.queryClient.ensureQueryData(experiencesQueryOptions);
    }

    return { surface: context.surface };
  },
  head: ({ loaderData }) =>
    loaderData?.surface === "admin"
      ? {
          meta: [
            { title: "Career | Aradea Atfal Admin" },
            { name: "robots", content: "noindex, nofollow" },
          ],
        }
      : {
          meta: [
            { title: "Career | Aradea Atfal" },
            {
              name: "description",
              content:
                "A timeline of Aradea Atfal's fullstack development experience and education, rooted in deep frontend expertise.",
            },
            { property: "og:title", content: "Career | Aradea Atfal" },
            {
              property: "og:description",
              content:
                "A timeline of fullstack development experience, deep frontend expertise, product work, and education.",
            },
            { property: "og:url", content: `${siteUrl}/career` },
          ],
          links: [{ rel: "canonical", href: `${siteUrl}/career` }],
        },
  pendingComponent: () => <RoutePending label="Loading career timeline" />,
  component: CareerRoute,
});

function CareerRoute() {
  const { surface } = Route.useLoaderData();
  return surface === "admin" ? <AdminCareer /> : <PublicCareer />;
}

function AdminCareer() {
  const { data: experiences } = useSuspenseQuery(adminExperiencesQueryOptions);

  return (
    <AdminLayout>
      <p className="text-sm font-semibold text-primary">Content</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Career</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Kelola pengalaman kerja dan pendidikan pada timeline publik.
      </p>
      <CareerManager experiences={experiences} />
    </AdminLayout>
  );
}

function PublicCareer() {
  const { data: experiences } = useSuspenseQuery(experiencesQueryOptions);

  return (
    <PublicLayout>
      <main className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <p className="mb-4 font-display text-xs tracking-[0.24em] text-primary uppercase">
            Career
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            The path so far.
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            A timeline of teams, classrooms, and product challenges that shaped
            how I approach fullstack work today, where frontend craft is my
            foundation.
          </p>
        </div>

        {experiences.length > 0 ? (
          <CareerTimeline experiences={experiences} />
        ) : (
          <div className="mt-12 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface p-8 text-center">
            <Milestone
              aria-hidden="true"
              className="size-10 text-muted-foreground"
            />
            <h2 className="mt-4 text-xl font-semibold">Timeline coming soon</h2>
            <p className="mt-2 text-muted-foreground">
              Career history has not been published yet.
            </p>
          </div>
        )}
      </main>
    </PublicLayout>
  );
}
