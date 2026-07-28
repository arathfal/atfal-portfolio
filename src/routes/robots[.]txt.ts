import { createFileRoute } from "@tanstack/react-router";

import { siteUrl } from "@/lib/site";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          [
            "User-agent: *",
            "Allow: /",
            "Disallow: /api/",
            `Sitemap: ${siteUrl}/sitemap.xml`,
            `Host: ${siteUrl}`,
            "",
          ].join("\n"),
          {
            headers: {
              "Cache-Control": "public, max-age=3600",
              "Content-Type": "text/plain; charset=utf-8",
            },
          },
        ),
    },
  },
});
