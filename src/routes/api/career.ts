import { createFileRoute } from "@tanstack/react-router";

import { listExperiences } from "@/lib/experiences.server";

export const Route = createFileRoute("/api/career")({
  server: {
    handlers: {
      GET: async () => {
        try {
          return Response.json(await listExperiences(), {
            headers: {
              "Cache-Control":
                "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
            },
          });
        } catch (error) {
          console.error("GET /api/career failed:", error);
          return Response.json(
            { error: "Failed to fetch career experiences." },
            { status: 500 },
          );
        }
      },
    },
  },
});
