import "@tanstack/react-start/server-only";

import { hasAdminSession } from "@/lib/auth.server";
import {
  getRequestHostname,
  hasValidMutationOrigin,
  isAdminHostname,
  isLocalHostname,
} from "@/lib/request";

export function privateJson(body: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "private, no-store");

  return Response.json(body, { ...init, headers });
}

export async function guardAdminApi(
  request: Request,
): Promise<Response | null> {
  const hostname = getRequestHostname(request);

  if (!isAdminHostname(hostname) && !isLocalHostname(hostname)) {
    return privateJson({ error: "Not found." }, { status: 404 });
  }

  if (!(await hasAdminSession(request))) {
    return privateJson({ error: "Unauthorized." }, { status: 401 });
  }

  if (
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    !hasValidMutationOrigin(request)
  ) {
    return privateJson({ error: "Invalid request origin." }, { status: 403 });
  }

  return null;
}
