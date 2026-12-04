import { z } from "zod";

export const adminProductStatusSchema = z
  .object({
    status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
    publishedAt: z.string().datetime().optional().nullable(),
    archivedAt: z.string().datetime().optional().nullable(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.status === "ACTIVE" && typeof value.publishedAt !== "string") {
      ctx.addIssue({
        code: "custom",
        path: ["publishedAt"],
        message: "dashboard.validation.dateTime",
      });
    }
    if (value.status === "ARCHIVED" && typeof value.archivedAt !== "string") {
      ctx.addIssue({
        code: "custom",
        path: ["archivedAt"],
        message: "dashboard.validation.dateTime",
      });
    }
    if (value.status === "INACTIVE" && value.archivedAt !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["archivedAt"],
        message: "dashboard.validation.mustBeNull",
      });
    }
  });

export type TAdminProductStatusBody = z.infer<typeof adminProductStatusSchema>;
