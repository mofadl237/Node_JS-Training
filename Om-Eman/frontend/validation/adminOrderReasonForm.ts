import { z } from "zod";
import { orderActionNoteSchema, orderActionReasonSchema } from "./adminOrderActionFields";

export const adminOrderReasonFormSchema = z.object({
  reason: orderActionReasonSchema,
  note: orderActionNoteSchema,
}).strict();

export type TAdminOrderReasonForm = z.infer<typeof adminOrderReasonFormSchema>;
