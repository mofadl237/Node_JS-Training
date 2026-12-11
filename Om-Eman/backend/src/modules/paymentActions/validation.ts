import { z } from "zod";

// Confirm carries no payload. An empty strict object still rejects unknown
// fields so the action cannot be reused to smuggle review data.
export const confirmPaymentSchema = z.object({}).strict().optional();

export const rejectPaymentSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(1, "reason must not be empty")
      .max(1000, "reason must not exceed 1000 characters"),
  })
  .strict();

export type IRejectPaymentBody = z.infer<typeof rejectPaymentSchema>;
