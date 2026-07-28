import { createFileRoute } from "@tanstack/react-router";

import { guardAdminApi, privateJson } from "@/lib/admin-api.server";
import {
  createProject,
  listAdminProjects,
  toAdminProject,
} from "@/lib/projects.server";
import { validateProjectInput } from "@/lib/validation";

export const Route = createFileRoute("/api/admin/projects")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await guardAdminApi(request);
        if (denied) return denied;
        return privateJson(await listAdminProjects());
      },
      POST: async ({ request }) => {
        const denied = await guardAdminApi(request);
        if (denied) return denied;

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return privateJson(
            { error: "Invalid request body." },
            { status: 400 },
          );
        }

        const parsed = validateProjectInput(body);
        if (!parsed.success) {
          return privateJson({ error: parsed.error }, { status: 400 });
        }

        const project = await createProject(parsed.data);
        return privateJson(toAdminProject(project), { status: 201 });
      },
    },
  },
});
