import { cairoLocalInputToUtc } from "@/lib/cairoTime";
import { normalizeDecimalInput } from "@/lib/normalizeDigits";
import { SELECTOR_FIELDS } from "@/validation/adminMerchantSettingsFields";
import type {
  IIncentiveFormValues,
  IProductFreeShippingFormValues,
  IThresholdFormValues,
} from "./formTypes";
import { isRecord } from "./readStored";

// Builds the candidate object that the payload schemas validate. Empty inputs
// are omitted (never defaulted); an unparseable date stays as typed so the
// schema reports it on that field.
const optionalMoney = (value: string): string | undefined => {
  const normalized = normalizeDecimalInput(value);
  return normalized === "" ? undefined : normalized;
};

const optionalInstant = (local: string): string | undefined => {
  const trimmed = local.trim();
  if (trimmed === "") return undefined;
  return cairoLocalInputToUtc(trimmed) ?? trimmed;
};

export const incentiveFormToCandidate = (values: IIncentiveFormValues): Record<string, unknown> => {
  const candidate: Record<string, unknown> = { enabled: values.enabled };
  if (values.type !== "") candidate["type"] = values.type;
  const money = {
    value: optionalMoney(values.value),
    minOrderSubtotal: optionalMoney(values.minOrderSubtotal),
    maxDiscountAmount: optionalMoney(values.maxDiscountAmount),
    startsAt: optionalInstant(values.startsAt),
    endsAt: optionalInstant(values.endsAt),
  };
  for (const [field, entry] of Object.entries(money)) {
    if (entry !== undefined) candidate[field] = entry;
  }
  for (const field of SELECTOR_FIELDS) candidate[field] = values[field];
  return candidate;
};

export const thresholdFormToCandidate = (values: IThresholdFormValues): Record<string, unknown> => {
  const amount = optionalMoney(values.amount);
  return { enabled: values.enabled, ...(amount !== undefined ? { amount } : {}) };
};

export const productFreeShippingFormToCandidate = (
  values: IProductFreeShippingFormValues,
): Record<string, unknown> => {
  const candidate: Record<string, unknown> = { enabled: values.enabled };
  for (const field of SELECTOR_FIELDS) candidate[field] = values[field];
  return candidate;
};

const MONEY_FIELDS: ReadonlySet<string> = new Set(["value", "minOrderSubtotal", "maxDiscountAmount"]);

// The other half of ONLINE_PAYMENT_INCENTIVES is re-sent unchanged: keep the
// stored instants as they are (no Cairo round trip) and only drop absent fields.
export const storedIncentiveCandidate = (raw: unknown): Record<string, unknown> | undefined => {
  if (!isRecord(raw)) return undefined;
  const candidate: Record<string, unknown> = {};
  for (const [field, entry] of Object.entries(raw)) {
    if (entry === null || entry === undefined) continue;
    candidate[field] = MONEY_FIELDS.has(field) && typeof entry === "number" ? String(entry) : entry;
  }
  if (candidate["type"] === "FIXED") candidate["type"] = "FIXED_AMOUNT";
  return candidate;
};
