import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ConflictError } from "../shared/errors.js";
import { ONLINE_PAYMENT_DESTINATIONS_KEY } from "../shared/managed-settings.js";
import { signDirectImageUpload } from "../modules/uploads/service.js";
import { checkoutProofFolder } from "./checkout-proof.service.js";
import { checkoutDestinationFingerprint, resolveCheckoutPaymentInstructions } from "./checkout-payment-channel.js";
import type {
  IAppliedCheckoutIncentive,
  ICheckoutQuoteInput,
  ICheckoutQuoteResult,
  IGuestAddressInput,
  TCheckoutPaymentMethod,
} from "./checkout-contracts.js";
import {
  loadCheckoutPackages,
  prepareCheckoutItems,
  type IPreparedItem,
} from "./checkout-items.service.js";
import {
  computeCheckoutTotals,
  type ICheckoutTotalsResult,
} from "./checkout-totals.service.js";
import {
  buildCheckoutQuoteInputHash,
  buildCheckoutQuoteResultHash,
  normalizeQuoteAddress,
  resolveCheckoutQuoteExpiry,
} from "./checkout-quote-hash.service.js";
import {
  createCheckoutQuoteToken,
  verifyCheckoutQuoteToken,
  type ICheckoutQuoteTokenPayload,
} from "./checkout-quote-token.service.js";

export interface IGetCheckoutQuoteOptions {
  customerId?: string;
  now?: Date;
}

interface IQuoteMatchParams {
  address: IGuestAddressInput;
  items: IPreparedItem[];
  couponCode?: string | undefined;
  paymentMethod: TCheckoutPaymentMethod;
  totals: ICheckoutTotalsResult;
  paymentDestination?: string | undefined;
}

function toIncentive(
  application: ICheckoutTotalsResult["onlineProductApplication"],
): IAppliedCheckoutIncentive {
  return {
    kind: application.kind,
    applied: application.applied,
    reasonCode: application.reasonCode,
    discountType: application.discountType,
    configuredValue: application.configuredValue?.toFixed(4) ?? null,
    appliedAmount: application.appliedAmount.toFixed(4),
  };
}

function buildAppliedIncentives(
  totals: ICheckoutTotalsResult,
): IAppliedCheckoutIncentive[] {
  const incentives: IAppliedCheckoutIncentive[] = [
    toIncentive(totals.onlineProductApplication),
    toIncentive(totals.onlineShippingApplication),
  ];

  if (totals.coupon) {
    incentives.push({
      kind: "COUPON",
      applied: true,
      reasonCode: "APPLIED",
      discountType: totals.coupon.discountType,
      configuredValue: totals.coupon.configuredValue.toFixed(4),
      appliedAmount: totals.couponDiscount.toFixed(4),
    });
  }
  if (totals.freeShippingApplied) {
    incentives.push({
      kind: "FREE_SHIPPING",
      applied: true,
      reasonCode: totals.freeShippingReason ?? "APPLIED",
      discountType: null,
      configuredValue: null,
      appliedAmount: totals.freeShippingDiscount.toFixed(4),
    });
  }
  return incentives;
}

export async function getCheckoutQuote(
  input: ICheckoutQuoteInput,
  options: IGetCheckoutQuoteOptions = {},
): Promise<ICheckoutQuoteResult> {
  const now = options.now ?? new Date();
  const address = normalizeQuoteAddress(input.address);
  const stored = input.paymentMethod === "ONLINE_TRANSFER" && input.onlinePaymentMethodId
    ? await prisma.systemSetting.findUnique({ where: { key: ONLINE_PAYMENT_DESTINATIONS_KEY }, select: { value: true } }) : null;
  const instructions = input.onlinePaymentMethodId ? resolveCheckoutPaymentInstructions(input, stored?.value) : undefined;
  const packages = await loadCheckoutPackages(prisma, input.items);
  const { preparedItems, subtotal } = prepareCheckoutItems(
    input.items,
    packages,
  );
  const totals = await computeCheckoutTotals(prisma, {
    couponCode: input.couponCode,
    customerId: options.customerId ?? "",
    subtotal,
    address: { ...address, street: "" },
    items: preparedItems,
    paymentMethod: input.paymentMethod,
    now,
  });

  const inputHash = buildCheckoutQuoteInputHash({
    paymentMethod: input.paymentMethod,
    couponCode: input.couponCode,
    address,
    items: preparedItems,
    paymentDestination: checkoutDestinationFingerprint(instructions),
  });
  const resultHash = buildCheckoutQuoteResultHash(totals);
  const expiresAt = resolveCheckoutQuoteExpiry(totals, now);
  const quoteId = createCheckoutQuoteToken({
    paymentMethod: input.paymentMethod,
    inputHash,
    resultHash,
    expiresAt,
    now,
  });

  return {
    quoteId,
    quoteExpiresAt: expiresAt.toISOString(),
    currency: env.DEFAULT_CURRENCY,
    paymentMethod: input.paymentMethod,
    ...(instructions && { paymentInstructions: instructions, proofUploadSignature: signDirectImageUpload(checkoutProofFolder(quoteId)) }),
    configVersion: totals.pricingConfigVersion,
    subtotal: totals.subtotal.toFixed(4),
    eligibleProductSubtotal: totals.eligibleProductSubtotal.toFixed(4),
    onlinePaymentProductDiscount:
      totals.onlinePaymentProductDiscount.toFixed(4),
    couponDiscount: totals.couponDiscount.toFixed(4),
    discountTotal: totals.discountTotal.toFixed(4),
    originalShipping: totals.originalShipping.toFixed(4),
    onlinePaymentShippingDiscount:
      totals.onlinePaymentShippingDiscount.toFixed(4),
    freeShippingDiscount: totals.freeShippingDiscount.toFixed(4),
    shippingDiscountTotal: totals.shippingDiscountTotal.toFixed(4),
    effectiveShipping: totals.effectiveShipping.toFixed(4),
    freeShippingApplied: totals.freeShippingApplied,
    freeShippingReason: totals.freeShippingReason,
    taxableSubtotal: totals.taxableSubtotal.toFixed(4),
    taxRateSnapshot: totals.taxRateSnapshot,
    taxTotal: totals.taxTotal.toFixed(4),
    grandTotal: totals.grandTotal.toFixed(4),
    totalSavings: totals.totalSavings.toFixed(4),
    appliedIncentives: buildAppliedIncentives(totals),
  };
}

export function validateCheckoutQuotePreflight(
  quoteId: string,
  paymentMethod: TCheckoutPaymentMethod,
  now = new Date(),
): ICheckoutQuoteTokenPayload {
  const payload = verifyCheckoutQuoteToken(quoteId, now);
  if (payload.pm !== paymentMethod) {
    throw new ConflictError(
      "Quote payment method does not match checkout",
      "QUOTE_PAYMENT_METHOD_MISMATCH",
    );
  }
  return payload;
}

export function assertCheckoutQuoteMatches(
  payload: ICheckoutQuoteTokenPayload,
  params: IQuoteMatchParams,
): void {
  const address = normalizeQuoteAddress(params.address);
  const inputHash = buildCheckoutQuoteInputHash({
    paymentMethod: params.paymentMethod,
    couponCode: params.couponCode,
    address,
    items: params.items,
    paymentDestination: params.paymentDestination,
  });
  const resultHash = buildCheckoutQuoteResultHash(params.totals);

  if (payload.ih !== inputHash || payload.rh !== resultHash) {
    throw new ConflictError(
      "Quote is stale; request a new quote",
      "QUOTE_STALE",
    );
  }
}
