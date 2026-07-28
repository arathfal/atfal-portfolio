import { createFileRoute } from "@tanstack/react-router";

import { privateJson } from "@/lib/admin-api.server";
import {
  createAdminSession,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/auth.server";
import {
  getRequestHostname,
  hasValidMutationOrigin,
  isAdminHostname,
  isLocalHostname,
} from "@/lib/request";

export const Route = createFileRoute("/api/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const hostname = getRequestHostname(request);

        if (
          (!isAdminHostname(hostname) && !isLocalHostname(hostname)) ||
          !hasValidMutationOrigin(request)
        ) {
          return privateJson({ error: "Invalid request." }, { status: 403 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return privateJson(
            { error: "Invalid credentials." },
            { status: 401 },
          );
        }

        if (
          typeof body !== "object" ||
          body === null ||
          !("username" in body) ||
          !("password" in body) ||
          typeof body.username !== "string" ||
          typeof body.password !== "string" ||
          !verifyAdminCredentials(body.username, body.password)
        ) {
          return privateJson(
            { error: "Invalid credentials." },
            { status: 401 },
          );
        }

        setAdminSessionCookie(await createAdminSession(body.username));
        return privateJson({ success: true });
      },
    },
  },
});
