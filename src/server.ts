import handler, { createServerEntry } from "@tanstack/react-start/server-entry";

import { isAdminHostname, normalizeHostname } from "@/lib/request";

export default createServerEntry({
  async fetch(request) {
    const url = new URL(request.url);
    const hostname = normalizeHostname(
      request.headers.get("x-forwarded-host") ?? url.host,
    );
    const canonicalUrl =
      process.env.VITE_SITE_URL ?? "https://aradea-atfal.my.id";
    const canonicalHostname = normalizeHostname(new URL(canonicalUrl).host);
    const vercelHostname = normalizeHostname(
      process.env.VERCEL_PROJECT_PRODUCTION_URL ?? null,
    );

    if (
      process.env.NODE_ENV === "production" &&
      vercelHostname &&
      hostname === vercelHostname &&
      hostname !== canonicalHostname
    ) {
      return Response.redirect(
        new URL(`${url.pathname}${url.search}`, canonicalUrl),
        308,
      );
    }

    const response = await handler.fetch(request);
    const headers = new Headers(response.headers);
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.append("Vary", "Host");

    if (
      isAdminHostname(hostname) ||
      url.pathname.startsWith("/api/admin") ||
      url.pathname.startsWith("/api/auth")
    ) {
      headers.set("Cache-Control", "private, no-store");
      headers.append("Vary", "Cookie");
    }

    return new Response(response.body, {
      headers,
      status: response.status,
      statusText: response.statusText,
    });
  },
});
