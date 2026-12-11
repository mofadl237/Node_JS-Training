import { z } from "zod";

const orderStatusValues = [
  "RECEIVED",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
  "FAILED_DELIVERY",
] as const;

// Unknown fields are rejected so the action cannot become a back door for
// paymentStatus or the derived timestamps.
export const changeOrderStatusSchema = z
  .object({
    status: z.enum(orderStatusValues),
    reason: z
      .string()
      .trim()
      .min(1, "reason must not be empty")
      .max(1000, "reason must not exceed 1000 characters")
      .optional(),
    note: z
      .string()
      .trim()
      .min(1, "note must not be empty")
      .max(2000, "note must not exceed 2000 characters")
      .optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.status === "CANCELED" && !value.reason) {
      ctx.addIssue({
        code: "custom",
        message: "reason is required when status is CANCELED",
        path: ["reason"],
      });
    }
  });

export type IChangeOrderStatusBody = z.infer<typeof changeOrderStatusSchema>;
