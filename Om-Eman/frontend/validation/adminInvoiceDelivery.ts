import { z } from "zod";

export const invoiceDeliverySchema = z.array(z.object({
  channel: z.enum(["EMAIL", "WHATSAPP"]),
  status: z.enum(["PENDING", "SENT", "FAILED", "CANCELED", "READ", "UNKNOWN"]),
}));
export type TInvoiceDelivery = z.infer<typeof invoiceDeliverySchema>;
