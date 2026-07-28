import { createFileRoute } from "@tanstack/react-router";

import { siteUrl } from "@/lib/site";

const pages = [
  { path: "", changeFrequency: "monthly", priority: "1.0" },
  { path: "/projects", changeFrequency: "weekly", priority: "0.9" },
  { path: "/career", changeFrequency: "monthly", priority: "0.8" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const urls = pages
          .map(
            (page) =>
              `<url><loc>${siteUrl}${page.path}</loc><changefreq>${page.changeFrequency}</changefreq><priority>${page.priority}</priority></url>`,
          )
          .join("");

        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
          {
            headers: {
              "Cache-Control": "public, max-age=3600",
              "Content-Type": "application/xml; charset=utf-8",
            },
          },
        );
      },
    },
  },
});
