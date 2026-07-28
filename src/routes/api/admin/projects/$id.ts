import { Prisma } from "@prisma/client";
import { createFileRoute } from "@tanstack/react-router";

import { guardAdminApi, privateJson } from "@/lib/admin-api.server";
import { deleteCloudinaryImage } from "@/lib/cloudinary.server";
import { prisma } from "@/lib/prisma.server";
import { toAdminProject, updateProject } from "@/lib/projects.server";
import { parseNumericId, validateProjectInput } from "@/lib/validation";

export const Route = createFileRoute("/api/admin/projects/$id")({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        const denied = await guardAdminApi(request);
        if (denied) return denied;

        const id = parseNumericId(params.id);
        if (!id) {
          return privateJson({ error: "Invalid project ID." }, { status: 400 });
        }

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

        try {
          const previous = await prisma.project.findUnique({ where: { id } });
          if (!previous) {
            return privateJson(
              { error: "Project not found." },
              { status: 404 },
            );
          }

          const project = await updateProject(id, parsed.data);

          if (
            previous.thumbnailPublicId &&
            previous.thumbnailPublicId !== parsed.data.thumbnailPublicId
          ) {
            deleteCloudinaryImage(previous.thumbnailPublicId).catch((error) => {
              console.error(
                "Failed to delete replaced Cloudinary image:",
                error,
              );
            });
          }

          return privateJson(toAdminProject(project));
        } catch (error) {
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
          ) {
            return privateJson(
              { error: "Project not found." },
              { status: 404 },
            );
          }
          throw error;
        }
      },
      DELETE: async ({ request, params }) => {
        const denied = await guardAdminApi(request);
        if (denied) return denied;

        const id = parseNumericId(params.id);
        if (!id) {
          return privateJson({ error: "Invalid project ID." }, { status: 400 });
        }

        try {
          const project = await prisma.project.delete({ where: { id } });

          if (project.thumbnailPublicId) {
            deleteCloudinaryImage(project.thumbnailPublicId).catch((error) => {
              console.error("Failed to delete Cloudinary image:", error);
            });
          }

          return privateJson({ success: true, id: project.id });
        } catch (error) {
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
          ) {
            return privateJson(
              { error: "Project not found." },
              { status: 404 },
            );
          }
          throw error;
        }
      },
    },
  },
});
