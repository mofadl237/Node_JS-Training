import { z } from "zod";
import { decimalStringSchema as amount } from "./checkout";
import { trackedOrderSchema } from "./track";

export const spices = ["pepper", "cumin", "curry", "turmeric", "paprika", "coriander", "cinnamon", "chilli", "garlic"] as const;
export const giftSchema = z.object({
  reward: z.string().max(60).nullable(),
  name: z.string().max(40), ordinal: z.number().int().positive().nullable(), hasBundle: z.boolean(), spices: z.array(z.enum(spices)),
  receipt: z.object({
    number: z.string(), placedAt: z.iso.datetime(), status: trackedOrderSchema.shape.status, shipment: z.string().nullable(),
    paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]).nullish(), paymentStatus: trackedOrderSchema.shape.paymentStatus.optional(),
    items: z.array(z.object({
      ar: z.string(), en: z.string().nullable(), packageAr: z.string().nullable(), packageEn: z.string().nullable(),
      quantity: amount, price: amount, total: amount, currentComponents: z.boolean(),
      components: z.array(z.object({ ar: z.string(), en: z.string().nullable(), quantity: amount.nullable() })),
    })),
    subtotal: amount, discount: amount, shipping: amount, grandTotal: amount, currency: z.string(),
  }),
});
export type TGift = z.infer<typeof giftSchema>;
