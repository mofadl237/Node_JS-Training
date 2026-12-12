import { z } from "zod";

const statusSchema = z.enum(["MISSING", "INVALID", "DISABLED", "OK"]);

export const adminMerchantSettingKeySchema = z.enum([
  "ONLINE_PAYMENT_INCENTIVES",
  "FREE_SHIPPING_THRESHOLD",
  "PRODUCT_FREE_SHIPPING",
  "ONLINE_PAYMENT_DESTINATIONS",
]);

export const adminMerchantSettingStateSchema = z.object({
  key: adminMerchantSettingKeySchema,
  id: z.string().nullable(),
  status: statusSchema,
  enforcement: z.literal("ENFORCED_IN_CHECKOUT"),
  value: z.unknown(),
  parts: z.object({ product: statusSchema, shipping: statusSchema }).nullable(),
  configVersion: z.string().nullable(),
  updatedAt: z.string().nullable(),
});

export const adminMerchantSettingListSchema = z.array(adminMerchantSettingStateSchema);

export const adminMerchantSettingWriteResultSchema = z.object({
  setting: adminMerchantSettingStateSchema,
  changed: z.boolean(),
});
