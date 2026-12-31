import { z } from "zod";
import { checkoutAddressSchema } from "./checkout";

const savedAddress = z.object({
  label: z.string().nullish(), phone: z.string().optional(), recipientName: z.string().optional(),
  address: z.preprocess(value => {
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).filter(([, field]) => field !== null));
  }, checkoutAddressSchema),
});
export const checkoutAddressesSchema = z.array(z.unknown()).transform(rows => rows.flatMap(row => {
  const result = savedAddress.safeParse(row);
  return result.success ? [result.data] : [];
}));
export type TSavedAddress = z.output<typeof savedAddress>;
