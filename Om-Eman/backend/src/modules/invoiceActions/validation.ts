import { z } from "zod";
import { invoiceIdParamSchema } from "../invoice/validation.js";

export { invoiceIdParamSchema };

export const issueInvoiceSchema = z
  .object({
    orderId: z.string().trim().min(1, "orderId is required"),
  })
  .strict();

export const voidInvoiceSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(1, "reason must not be empty")
      .max(1000, "reason must not exceed 1000 characters"),
  })
  .strict();

export type IIssueInvoiceBody = z.infer<typeof issueInvoiceSchema>;
export type IVoidInvoiceBody = z.infer<typeof voidInvoiceSchema>;
