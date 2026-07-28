import { Prisma } from "@prisma/client";
import { createFileRoute } from "@tanstack/react-router";

import { guardAdminApi, privateJson } from "@/lib/admin-api.server";
import { deleteCloudinaryImage } from "@/lib/cloudinary.server";
import { toAdminExperience, updateExperience } from "@/lib/experiences.server";
import { prisma } from "@/lib/prisma.server";
import { parseNumericId, validateExperienceInput } from "@/lib/validation";

export const Route = createFileRoute("/api/admin/career/$id")({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        const denied = await guardAdminApi(request);
        if (denied) return denied;

        const id = parseNumericId(params.id);
        if (!id) {
          return privateJson(
            { error: "Invalid experience ID." },
            { status: 400 },
          );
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

        const parsed = validateExperienceInput(body);
        if (!parsed.success) {
          return privateJson({ error: parsed.error }, { status: 400 });
        }

        try {
          const previous = await prisma.experience.findUnique({
            where: { id },
          });
          if (!previous) {
            return privateJson(
              { error: "Experience not found." },
              { status: 404 },
            );
          }

          const experience = await updateExperience(id, parsed.data);

          if (
            previous.logoPublicId &&
            previous.logoPublicId !== parsed.data.logoPublicId
          ) {
            deleteCloudinaryImage(previous.logoPublicId).catch((error) => {
              console.error("Failed to delete replaced career logo:", error);
            });
          }

          return privateJson(toAdminExperience(experience));
        } catch (error) {
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
          ) {
            return privateJson(
              { error: "Experience not found." },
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
          return privateJson(
            { error: "Invalid experience ID." },
            { status: 400 },
          );
        }

        try {
          const experience = await prisma.experience.delete({ where: { id } });

          if (experience.logoPublicId) {
            deleteCloudinaryImage(experience.logoPublicId).catch((error) => {
              console.error("Failed to delete career logo:", error);
            });
          }

          return privateJson({ success: true, id: experience.id });
        } catch (error) {
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
          ) {
            return privateJson(
              { error: "Experience not found." },
              { status: 404 },
            );
          }
          throw error;
        }
      },
    },
  },
});
