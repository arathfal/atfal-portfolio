import { createFileRoute } from "@tanstack/react-router";

import { guardAdminApi, privateJson } from "@/lib/admin-api.server";
import {
  createExperience,
  listAdminExperiences,
  toAdminExperience,
} from "@/lib/experiences.server";
import { validateExperienceInput } from "@/lib/validation";

export const Route = createFileRoute("/api/admin/career")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await guardAdminApi(request);
        if (denied) return denied;
        return privateJson(await listAdminExperiences());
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

        const parsed = validateExperienceInput(body);
        if (!parsed.success) {
          return privateJson({ error: parsed.error }, { status: 400 });
        }

        const experience = await createExperience(parsed.data);
        return privateJson(toAdminExperience(experience), { status: 201 });
      },
    },
  },
});
