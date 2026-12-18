import { Prisma } from "@prisma/client";
import type { TCheckoutPaymentMethod } from "./checkout-contracts.js";
import type { ITransactionClient } from "./document-number.service.js";
import { resolveCoupon, type IResolvedCoupon } from "./coupon.service.js";
import { resolveShippingPrice } from "./shipping-price.service.js";
import { loadShippingPricingConfig } from "./shipping-pricing-config.service.js";
import { computeShippingPricing } from "./shipping-pricing.service.js";
import { loadOnlinePaymentIncentivesConfig } from "./online-payment-incentives-config.service.js";
import {
  computeOnlineProductIncentive,
  computeOnlineShippingIncentive,
  type IOnlineIncentiveApplication,
  type IOnlineIncentiveItem,
} from "./online-payment-incentives.service.js";
import { buildCheckoutIncentiveSnapshot } from "./checkout-incentive-snapshot.service.js";
import { netSalesByItem } from "./checkout-net-sales.js";

// Money rules for checkout: coupon discount, shipping tariff, tax rate, and
// the grand total. Extracted from guest-checkout.service.ts so each file
// stays under the 200-line limit.

export interface IOrderTotals {
  subtotal: string;
  discountTotal: string;
  shippingTotal: string;
  taxTotal: string;
  grandTotal: string;
  currency: string;
}

export interface IAddressSnapshotInput {
  governorate: string;
  city: string;
  district?: string;
  street: string;
  building?: string;
  floor?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

// Reads the single tax rate from SystemSetting. Missing setting = no tax;
// the MVP never invents a rate.
async function readTaxRate(tx: ITransactionClient): Promise<number> {
  const setting = await tx.systemSetting.findUnique({
    where: { key: "TAX_RATE" },
    select: { value: true },
  });
  const raw = setting?.value as { rate?: unknown } | null | undefined;
  const rate = typeof raw?.rate === "number" ? raw.rate : 0;
  return Math.max(0, Math.min(rate, 1));
}

export interface ICheckoutTotalsResult {
  netSalesByItem: Prisma.Decimal[];
  subtotal: Prisma.Decimal;
  eligibleProductSubtotal: Prisma.Decimal;
  onlinePaymentProductDiscount: Prisma.Decimal;
  couponDiscount: Prisma.Decimal;
  discountTotal: Prisma.Decimal;
  originalShipping: Prisma.Decimal;
  onlinePaymentShippingDiscount: Prisma.Decimal;
  freeShippingDiscount: Prisma.Decimal;
  shippingDiscountTotal: Prisma.Decimal;
  effectiveShipping: Prisma.Decimal;
  shippingTotal: Prisma.Decimal;
  freeShippingApplied: boolean;
  freeShippingReason: ReturnType<typeof computeShippingPricing>["freeShippingReason"];
  taxableSubtotal: Prisma.Decimal;
  taxRateSnapshot: string;
  taxTotal: Prisma.Decimal;
  grandTotal: Prisma.Decimal;
  totalSavings: Prisma.Decimal;
  pricingConfigVersion: string | null;
  shippingPricingFingerprint: string;
  pricingSnapshotAt: Date;
  incentiveSnapshot: Prisma.InputJsonObject;
  coupon: IResolvedCoupon | null;
  onlineProductApplication: IOnlineIncentiveApplication;
  onlineShippingApplication: IOnlineIncentiveApplication;
}

function roundMoney(value: Prisma.Decimal): Prisma.Decimal {
  return value.toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
}

function nonNegative(value: Prisma.Decimal): Prisma.Decimal {
  return value.isNegative() ? new Prisma.Decimal(0) : value;
}

export async function computeCheckoutTotals(
  tx: ITransactionClient,
  params: {
    couponCode?: string | undefined;
    customerId: string;
    subtotal: Prisma.Decimal;
    address: IAddressSnapshotInput;
    items: readonly IOnlineIncentiveItem[];
    paymentMethod: TCheckoutPaymentMethod;
    now?: Date;
  },
): Promise<ICheckoutTotalsResult> {
  const now = params.now ?? new Date();
  const incentiveConfig = await loadOnlinePaymentIncentivesConfig(tx);
  const onlineProduct = computeOnlineProductIncentive({
    paymentMethod: params.paymentMethod,
    subtotal: params.subtotal,
    items: params.items,
    config: incentiveConfig,
    now,
  });

  const couponBase = nonNegative(
    params.subtotal.minus(onlineProduct.onlinePaymentProductDiscount),
  );
  const coupon = await resolveCoupon(
    tx,
    params.couponCode,
    params.customerId,
    params.subtotal,
    { discountBase: couponBase },
  );
  const couponDiscount = coupon?.discount ?? new Prisma.Decimal(0);
  const discountTotal = onlineProduct.onlinePaymentProductDiscount.add(
    couponDiscount,
  );
  const thresholdBasis = nonNegative(params.subtotal.minus(discountTotal));

  const shipping = await resolveShippingPrice(tx, params.address.governorate, params.address.city);
  const shippingConfig = await loadShippingPricingConfig(tx);
  const freeShipping = computeShippingPricing({
    originalShipping: shipping.baseCost,
    thresholdBasis,
    items: params.items,
    config: shippingConfig,
  });
  const onlineShipping = computeOnlineShippingIncentive({
    paymentMethod: params.paymentMethod,
    subtotal: params.subtotal,
    originalShipping: freeShipping.originalShipping,
    items: params.items,
    freeShippingApplied: freeShipping.freeShippingApplied,
    config: incentiveConfig,
    now,
  });
  const shippingDiscountTotal = freeShipping.freeShippingDiscount
    .add(onlineShipping.onlinePaymentShippingDiscount)
    .toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
  const effectiveShipping = nonNegative(
    freeShipping.originalShipping.minus(shippingDiscountTotal),
  );

  const taxRate = await readTaxRate(tx);
  const shippingPricingFingerprint = JSON.stringify({
    thresholdAmount: shippingConfig.thresholdAmount?.toFixed(4) ?? null,
    productFreeShipping: shippingConfig.productFreeShipping,
  });
  const taxableSubtotal = thresholdBasis;
  const taxTotal = roundMoney(taxableSubtotal.mul(taxRate));
  const grandTotal = roundMoney(
    taxableSubtotal.add(taxTotal).add(effectiveShipping),
  );
  const totalSavings = roundMoney(
    discountTotal.add(shippingDiscountTotal),
  );

  return {
    subtotal: roundMoney(params.subtotal),
    netSalesByItem: netSalesByItem(params.items, incentiveConfig.product.config?.eligibility ?? null,
      onlineProduct.onlinePaymentProductDiscount, taxableSubtotal),
    eligibleProductSubtotal: onlineProduct.eligibleProductSubtotal,
    onlinePaymentProductDiscount:
      onlineProduct.onlinePaymentProductDiscount,
    couponDiscount,
    discountTotal,
    originalShipping: freeShipping.originalShipping,
    onlinePaymentShippingDiscount:
      onlineShipping.onlinePaymentShippingDiscount,
    freeShippingDiscount: freeShipping.freeShippingDiscount,
    shippingDiscountTotal,
    effectiveShipping,
    shippingTotal: effectiveShipping,
    freeShippingApplied: freeShipping.freeShippingApplied,
    freeShippingReason: freeShipping.freeShippingReason,
    taxableSubtotal,
    taxRateSnapshot: taxRate.toFixed(6),
    taxTotal,
    grandTotal,
    totalSavings,
    pricingConfigVersion: incentiveConfig.configVersion,
    shippingPricingFingerprint,
    pricingSnapshotAt: now,
    incentiveSnapshot: buildCheckoutIncentiveSnapshot({
      paymentMethod: params.paymentMethod,
      subtotal: params.subtotal,
      eligibleProductSubtotal: onlineProduct.eligibleProductSubtotal,
      onlinePaymentProductDiscount:
        onlineProduct.onlinePaymentProductDiscount,
      coupon,
      couponDiscount,
      freeShippingApplied: freeShipping.freeShippingApplied,
      freeShippingReason: freeShipping.freeShippingReason,
      freeShippingDiscount: freeShipping.freeShippingDiscount,
      onlinePaymentShippingDiscount:
        onlineShipping.onlinePaymentShippingDiscount,
      onlineProductApplication: onlineProduct.application,
      onlineShippingApplication: onlineShipping.application,
      pricingConfigVersion: incentiveConfig.configVersion,
      calculatedAt: now,
    }),
    coupon,
    onlineProductApplication: onlineProduct.application,
    onlineShippingApplication: onlineShipping.application,
  };
}

// The order keeps an immutable copy of the delivery address (AGENTS.md rule
// 5): old orders must stay correct when the customer edits their addresses.
export function buildOrderAddressSnapshot(
  address: IAddressSnapshotInput,
  phone: string,
  recipientName: string,
): Prisma.OrderAddressSnapshotCreateWithoutOrderInput {
  return {
    recipientName,
    phone,
    governorate: address.governorate,
    city: address.city,
    district: address.district ?? null,
    street: address.street,
    building: address.building ?? null,
    floor: address.floor ?? null,
    landmark: address.landmark ?? null,
    latitude:
      address.latitude !== undefined
        ? new Prisma.Decimal(address.latitude.toFixed(4))
        : null,
    longitude:
      address.longitude !== undefined
        ? new Prisma.Decimal(address.longitude.toFixed(4))
        : null,
  };
}
