import { createFileRoute } from "@tanstack/react-router";

import { privateJson } from "@/lib/admin-api.server";
import { clearAdminSessionCookie } from "@/lib/auth.server";
import { hasValidMutationOrigin } from "@/lib/request";

export const Route = createFileRoute("/api/auth/logout")({
  server: {
    handlers: {
      POST: ({ request }) => {
        if (!hasValidMutationOrigin(request)) {
          return privateJson(
            { error: "Invalid request origin." },
            { status: 403 },
          );
        }

        clearAdminSessionCookie();
        return privateJson({ success: true });
      },
    },
  },
});
