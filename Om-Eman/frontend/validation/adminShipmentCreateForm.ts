import { z } from "zod";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";
import { orderActionNoteSchema } from "./adminOrderActionFields";
import { SHIPMENT_TRACKING_MAX } from "./adminShipmentActions";

const ARABIC_DECIMAL_SEPARATOR = String.fromCharCode(0x066b);
const decimalInput = (value: string) => normalizeArabicDigits(value.trim()).replace(ARABIC_DECIMAL_SEPARATOR, ".");
const money = z.string().trim().min(1, "dashboard.validation.required").transform(decimalInput)
  .pipe(z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/, "dashboard.orders.shipments.validation.decimal"));
const optionalMoney = z.string().trim().transform((value) => value || undefined).pipe(money.optional());
const DAYS_ERROR = "dashboard.orders.shipments.validation.days";
const etaDays = z.string().trim().transform((value) => normalizeArabicDigits(value) || undefined)
  .pipe(z.string().regex(/^\d+$/, DAYS_ERROR)
    .pipe(z.coerce.number<string>({ error: DAYS_ERROR }).int(DAYS_ERROR).min(0, DAYS_ERROR).max(2147483647, DAYS_ERROR))
    .optional());

export const adminShipmentCreateFormSchema = z.object({
  carrierId: z.string().trim().min(1, "dashboard.validation.required"),
  expectedCost: money,
  codAmount: optionalMoney,
  etaMinDays: etaDays,
  etaMaxDays: etaDays,
  trackingNumber: z.string().trim().max(SHIPMENT_TRACKING_MAX, "dashboard.validation.tooLong"),
  notes: orderActionNoteSchema,
}).strict().superRefine(({ etaMinDays, etaMaxDays }, ctx) => {
  if (etaMinDays !== undefined && etaMaxDays !== undefined && etaMinDays > etaMaxDays) {
    ctx.addIssue({ code: "custom", path: ["etaMaxDays"], message: "dashboard.orders.shipments.validation.etaRange" });
  }
});

export type TShipmentCreateFormInput = z.input<typeof adminShipmentCreateFormSchema>;
export type TShipmentCreateForm = z.output<typeof adminShipmentCreateFormSchema>;
