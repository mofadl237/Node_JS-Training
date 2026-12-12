import { z } from "zod";

export const onlinePaymentChannelSchema = z.enum(["BANK_TRANSFER", "INSTAPAY", "WALLET", "VODAFONE_CASH"]);
export const onlinePaymentMethodIdSchema = z.string().regex(/^[a-z0-9-]{8,64}$/);
const https = z.url({ protocol: /^https$/ });
const localImage = z.string().regex(/^\/[A-Za-z0-9][A-Za-z0-9/_.-]*$/)
  .refine((value) => !value.split("/").includes(".."));

export const onlinePaymentInstructionsSchema = z.object({
  id: onlinePaymentMethodIdSchema.optional(),
  label: z.string().trim().min(2).max(80).optional(),
  channel: onlinePaymentChannelSchema,
  destination: z.string().trim().min(3).max(100),
  link: https.nullable(),
  qr: https.or(localImage).nullable(),
  beneficiary: z.string().trim().max(100).nullable().optional(),
});

export const onlinePaymentOptionsSchema = z.array(z.object({
  id: onlinePaymentMethodIdSchema,
  channel: onlinePaymentChannelSchema,
  label: z.string().trim().min(2).max(80),
}));

export const onlinePaymentDestinationSchema = onlinePaymentInstructionsSchema.extend({
  id: onlinePaymentMethodIdSchema,
  label: z.string().trim().min(2).max(80),
  beneficiary: z.string().trim().min(2).max(100).nullable(),
  destination: z.string().trim().min(3).max(100).regex(/^[A-Za-z0-9@.+() _-]+$/),
  enabled: z.boolean(),
}).strict();

export const onlinePaymentDestinationsSchema = z.object({
  methods: z.array(onlinePaymentDestinationSchema).max(20).refine(
    (methods) => new Set(methods.map(({ id }) => id)).size === methods.length,
  ),
}).strict();
