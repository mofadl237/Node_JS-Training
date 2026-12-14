import { z } from "zod";

export const onlinePaymentChannelSchema = z.enum(["BANK_TRANSFER", "INSTAPAY", "WALLET", "VODAFONE_CASH"]);
export type IOnlinePaymentChannel = z.infer<typeof onlinePaymentChannelSchema>;

const destinationSchema = z.string().trim().min(3).max(100).regex(/^[A-Za-z0-9@.+() _-]+$/);
const linkSchema = z.url({ protocol: /^https$/ });
const localImageSchema = z.string().regex(/^\/[A-Za-z0-9][A-Za-z0-9/_.-]*$/)
  .refine((value) => !value.split("/").includes(".."));

export const onlinePaymentMethodIdSchema = z.string().regex(/^[a-z0-9-]{8,64}$/);

export const onlinePaymentInstructionsSchema = z.object({
  id: onlinePaymentMethodIdSchema,
  channel: onlinePaymentChannelSchema,
  label: z.string().trim().min(2).max(80),
  destination: destinationSchema,
  beneficiary: z.string().trim().min(2).max(100).nullable(),
  link: linkSchema.nullable(),
  qr: linkSchema.or(localImageSchema).nullable(),
}).strict();

const onlinePaymentDestinationSchema = onlinePaymentInstructionsSchema.extend({ enabled: z.boolean() });

export const onlinePaymentDestinationsSchema = z.object({
  methods: z.array(onlinePaymentDestinationSchema).max(20).refine(
    (methods) => new Set(methods.map(({ id }) => id)).size === methods.length,
    "Payment method IDs must be unique",
  ),
}).strict();

type IOnlinePaymentDestination = z.infer<typeof onlinePaymentDestinationSchema>;
export type IOnlinePaymentInstructions = Omit<IOnlinePaymentDestination, "enabled">;

const legacyNames = { VODAFONE_CASH: "Vodafone Cash", INSTAPAY: "InstaPay" } as const;

const configuredChannel = (channel: keyof typeof legacyNames): IOnlinePaymentDestination | null => {
  const prefix = `PAYMENT_${channel}`;
  const destination = destinationSchema.safeParse(process.env[`${prefix}_DESTINATION`]);
  if (!destination.success) return null;
  const link = linkSchema.safeParse(process.env[`${prefix}_LINK`]?.trim());
  const qr = linkSchema.or(localImageSchema).safeParse(process.env[`${prefix}_QR`]?.trim());
  return {
    id: `env-${channel.toLowerCase().replaceAll("_", "-")}`,
    channel,
    label: legacyNames[channel],
    destination: destination.data,
    beneficiary: null,
    link: link.success ? link.data : null,
    qr: qr.success ? qr.data : null,
    enabled: true,
  };
};

export const getOnlinePaymentDestinations = (value?: unknown): IOnlinePaymentDestination[] => {
  if (value === undefined) {
    return (["VODAFONE_CASH", "INSTAPAY"] as const).flatMap((channel) => configuredChannel(channel) ?? []);
  }
  const parsed = onlinePaymentDestinationsSchema.safeParse(value);
  return parsed.success ? parsed.data.methods : [];
};

export const getOnlinePaymentOptions = (value?: unknown): IOnlinePaymentInstructions[] =>
  getOnlinePaymentDestinations(value).flatMap(({ enabled, ...method }) => enabled ? [method] : []);
