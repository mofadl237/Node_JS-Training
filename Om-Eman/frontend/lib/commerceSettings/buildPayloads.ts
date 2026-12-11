import type {
  IFreeShippingThresholdPayload,
  IMerchantIncentivePayload,
  IOnlinePaymentIncentivesPayload,
  IProductFreeShippingPayload,
  TIncentiveKind,
} from "@/interface";
import {
  incentivePayloadSchema,
  productFreeShippingPayloadSchema,
  thresholdPayloadSchema,
} from "@/validation/adminMerchantSettingsPayload";
import type {
  IIncentiveFormValues,
  IProductFreeShippingFormValues,
  IThresholdFormValues,
} from "./formTypes";
import { storedIncentivePart } from "./readStored";
import {
  incentiveFormToCandidate,
  productFreeShippingFormToCandidate,
  storedIncentiveCandidate,
  thresholdFormToCandidate,
} from "./toPayload";

export type TBuildResult<T> =
  | { ok: true; payload: T }
  | { ok: false; reason: "INVALID" | "OTHER_PART_INVALID" };

export const buildIncentivePart = (
  values: IIncentiveFormValues,
): TBuildResult<IMerchantIncentivePayload> => {
  const parsed = incentivePayloadSchema.safeParse(incentiveFormToCandidate(values));
  return parsed.success ? { ok: true, payload: parsed.data } : { ok: false, reason: "INVALID" };
};

// ONLINE_PAYMENT_INCENTIVES is one key holding both incentives; saving one
// re-sends the other exactly as stored so it is never dropped or altered.
export const buildIncentivesPayload = (
  kind: TIncentiveKind,
  values: IIncentiveFormValues,
  storedValue: unknown,
): TBuildResult<IOnlinePaymentIncentivesPayload> => {
  const edited = buildIncentivePart(values);
  if (!edited.ok) return edited;

  const otherKind: TIncentiveKind = kind === "product" ? "shipping" : "product";
  const storedOther = storedIncentivePart(storedValue, otherKind);
  const payload: IOnlinePaymentIncentivesPayload = { [kind]: edited.payload };
  if (storedOther !== undefined && storedOther !== null) {
    const candidate = storedIncentiveCandidate(storedOther);
    const parsed = incentivePayloadSchema.safeParse(candidate);
    if (!parsed.success) return { ok: false, reason: "OTHER_PART_INVALID" };
    payload[otherKind] = parsed.data;
  }
  return { ok: true, payload };
};

export const buildThresholdPayload = (
  values: IThresholdFormValues,
): TBuildResult<IFreeShippingThresholdPayload> => {
  const parsed = thresholdPayloadSchema.safeParse(thresholdFormToCandidate(values));
  return parsed.success ? { ok: true, payload: parsed.data } : { ok: false, reason: "INVALID" };
};

export const buildProductFreeShippingPayload = (
  values: IProductFreeShippingFormValues,
): TBuildResult<IProductFreeShippingPayload> => {
  const parsed = productFreeShippingPayloadSchema.safeParse(
    productFreeShippingFormToCandidate(values),
  );
  return parsed.success ? { ok: true, payload: parsed.data } : { ok: false, reason: "INVALID" };
};
