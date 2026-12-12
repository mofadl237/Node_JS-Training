import { z } from "zod";
import { orderActionReasonSchema } from "./adminOrderActionFields";
import { adminEntityIdSchema, INVOICE_STATUS_VALUES } from "./adminOrderCommon";
import { adminInvoiceHeaderSchema } from "./adminInvoice";

export const adminInvoiceIssueBodySchema = z
  .object({ orderId: adminEntityIdSchema })
  .strict();

export const adminInvoiceVoidBodySchema = z
  .object({
    reason: orderActionReasonSchema,
  })
  .strict();

export const adminInvoiceActionResultSchema = adminInvoiceHeaderSchema.extend({
  orderId: z.string(),
  status: z.enum(INVOICE_STATUS_VALUES),
});

export type TAdminInvoiceIssueBody = z.infer<typeof adminInvoiceIssueBodySchema>;
export type TAdminInvoiceVoidBody = z.infer<typeof adminInvoiceVoidBodySchema>;
export type TAdminInvoiceActionResult = z.infer<typeof adminInvoiceActionResultSchema>;
