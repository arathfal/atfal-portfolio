import { queryOptions } from "@tanstack/react-query";

import {
  getAdminExperiences,
  getAdminProjects,
  getExperiences,
  getProjects,
} from "@/lib/data.functions";
import { PUBLIC_DATA_STALE_TIME } from "@/lib/cache";

export const projectsQueryOptions = (featured = false) =>
  queryOptions({
    queryKey: ["projects", { featured }],
    queryFn: () => getProjects({ data: { featured } }),
    staleTime: PUBLIC_DATA_STALE_TIME,
  });

export const experiencesQueryOptions = queryOptions({
  queryKey: ["experiences"],
  queryFn: () => getExperiences(),
  staleTime: PUBLIC_DATA_STALE_TIME,
});

export const adminProjectsQueryOptions = queryOptions({
  queryKey: ["admin", "projects"],
  queryFn: () => getAdminProjects(),
  staleTime: 15_000,
});

export const adminExperiencesQueryOptions = queryOptions({
  queryKey: ["admin", "experiences"],
  queryFn: () => getAdminExperiences(),
  staleTime: 15_000,
});
