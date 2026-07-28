import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHost,
  setResponseHeaders,
} from "@tanstack/react-start/server";

import { hasAdminSession } from "@/lib/auth.server";
import { createPublicCacheHeaders } from "@/lib/cache";
import {
  listAdminExperiences,
  listExperiences,
} from "@/lib/experiences.server";
import { listAdminProjects, listProjects } from "@/lib/projects.server";
import { isAdminHostname, normalizeHostname } from "@/lib/request";

export type SurfaceContext = {
  authenticated: boolean;
  surface: "admin" | "public";
};

function currentHostname(): string {
  return normalizeHostname(getRequestHost({ xForwardedHost: true }));
}

async function requireAdminSurface(): Promise<void> {
  if (!isAdminHostname(currentHostname()) || !(await hasAdminSession())) {
    throw redirect({ to: "/login" });
  }
}

async function loadData<T>(
  operation: string,
  loader: () => Promise<T>,
): Promise<T> {
  try {
    return await loader();
  } catch (error) {
    console.error(`${operation} failed:`, error);
    throw new Error("The requested data is temporarily unavailable.");
  }
}

export const getSurfaceContext = createServerFn({ method: "GET" }).handler(
  async (): Promise<SurfaceContext> => {
    const surface = isAdminHostname(currentHostname()) ? "admin" : "public";

    return {
      surface,
      authenticated: surface === "admin" && (await hasAdminSession()),
    };
  },
);

export const getProjects = createServerFn({ method: "GET" })
  .validator((data: { featured?: boolean }) => ({
    featured: data.featured === true,
  }))
  .handler(({ data }) => {
    setResponseHeaders(createPublicCacheHeaders());
    return loadData("Loading public projects", () =>
      listProjects(data.featured),
    );
  });

export const getExperiences = createServerFn({ method: "GET" }).handler(() => {
  setResponseHeaders(createPublicCacheHeaders());
  return loadData("Loading public experiences", listExperiences);
});

export const getAdminProjects = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireAdminSurface();
    return loadData("Loading admin projects", listAdminProjects);
  },
);

export const getAdminExperiences = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireAdminSurface();
    return loadData("Loading admin experiences", listAdminExperiences);
  },
);
