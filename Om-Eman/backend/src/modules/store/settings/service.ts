import { prisma } from "../../../config/prisma.js";
import { env } from "../../../config/env.js";
import { getOnlinePaymentOptions, type IOnlinePaymentChannel } from "../../../config/online-payment.js";
import { ONLINE_PAYMENT_DESTINATIONS_KEY } from "../../../shared/managed-settings.js";
import { parseShippingPricingConfig } from "../../../services/shipping-pricing-config.service.js";
import { parseOnlinePaymentIncentivesConfig } from "../../../services/online-payment-incentives-config.service.js";

// Public store settings (B5). SystemSetting rows are internal, so this endpoint
// exposes a hard-coded whitelist only - the customer never sees anything else
// (tax internals, employee data, etc.). Missing keys return null: the MVP never
// invents business values.

export interface IStoreContact {
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  workingHours: string | null;
  address: string | null;
}

export interface IStoreSocial {
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
}

export interface IStoreOnlineProductDiscount {
  minOrderSubtotal: string | null;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: string;
}

export interface IStoreSettings {
  currency: string;
  taxRate: number | null;
  // Free-shipping threshold from settings; null when the store has not
  // configured it (the frontend must not display a fake threshold).
  freeShippingThreshold: string | null;
  onlineProductDiscount: IStoreOnlineProductDiscount | null;
  contact: IStoreContact;
  social: IStoreSocial;
  onlinePaymentChannels: IOnlinePaymentChannel[];
  onlinePaymentOptions: { id: string; channel: IOnlinePaymentChannel; label: string }[];
}

interface ISettingRow {
  key: string;
  value: unknown;
}

const SETTING_KEYS = [
  "TAX_RATE",
  "FREE_SHIPPING_THRESHOLD",
  "STORE_CONTACT",
  "STORE_SOCIAL",
  ONLINE_PAYMENT_DESTINATIONS_KEY,
  "ONLINE_PAYMENT_INCENTIVES",
] as const;

function readNumber(value: unknown, field: string): number | null {
  if (value === null || typeof value !== "object") return null;
  const rate = (value as Record<string, unknown>)[field];
  return typeof rate === "number" ? rate : null;
}

// Uses the checkout engine's own parser so the storefront can only announce a
// threshold the checkout actually applies (disabled/invalid => null).
function readFreeShippingThreshold(value: unknown): string | null {
  const parsed = parseShippingPricingConfig({
    threshold: value,
    productFreeShipping: undefined,
  });
  return parsed.thresholdAmount === null
    ? null
    : parsed.thresholdAmount.toFixed(4);
}

function readOnlineProductDiscount(value: unknown): IStoreOnlineProductDiscount | null {
  const parsed = parseOnlinePaymentIncentivesConfig(value);
  if (parsed.product.status !== "OK" || !parsed.product.config) return null;
  const config = parsed.product.config;
  const now = new Date();
  if (config.startsAt && now < config.startsAt) return null;
  if (config.endsAt && now >= config.endsAt) return null;
  return {
    minOrderSubtotal: config.minOrderSubtotal ? config.minOrderSubtotal.toFixed(4) : null,
    discountType: config.type,
    discountValue: config.value.toFixed(4),
  };
}

function readStringMap(
  value: unknown,
  fields: readonly string[],
): Record<string, string | null> {
  const result: Record<string, string | null> = {};
  for (const field of fields) {
    result[field] = null;
  }
  if (value === null || typeof value !== "object") return result;
  const record = value as Record<string, unknown>;
  for (const field of fields) {
    const raw = record[field];
    if (typeof raw === "string" && raw.trim() !== "") {
      result[field] = raw.trim();
    }
  }
  return result;
}

export class StoreSettingsService {
  async getPublic(): Promise<IStoreSettings> {
    const rows = await prisma.systemSetting.findMany({
      where: { key: { in: [...SETTING_KEYS] } },
      select: { key: true, value: true },
    });
    const byKey = new Map<string, unknown>(
      rows.map((row: ISettingRow) => [row.key, row.value]),
    );

    const contact = readStringMap(byKey.get("STORE_CONTACT"), [
      "whatsapp",
      "phone",
      "email",
      "workingHours",
      "address",
    ]);
    const social = readStringMap(byKey.get("STORE_SOCIAL"), [
      "facebook",
      "instagram",
      "tiktok",
      "youtube",
    ]);

    const taxRate = readNumber(byKey.get("TAX_RATE"), "rate");
    const onlinePaymentOptions = getOnlinePaymentOptions(byKey.get(ONLINE_PAYMENT_DESTINATIONS_KEY))
      .map(({ id, channel, label }) => ({ id, channel, label }));

    return {
      currency: env.DEFAULT_CURRENCY,
      taxRate,
      onlinePaymentChannels: [...new Set(onlinePaymentOptions.map(({ channel }) => channel))],
      onlinePaymentOptions,
      freeShippingThreshold: readFreeShippingThreshold(
        byKey.get("FREE_SHIPPING_THRESHOLD"),
      ),
      onlineProductDiscount: readOnlineProductDiscount(
        byKey.get("ONLINE_PAYMENT_INCENTIVES"),
      ),
      contact: {
        whatsapp: contact.whatsapp ?? null,
        phone: contact.phone ?? null,
        email: contact.email ?? null,
        workingHours: contact.workingHours ?? null,
        address: contact.address ?? null,
      },
      social: {
        facebook: social.facebook ?? null,
        instagram: social.instagram ?? null,
        tiktok: social.tiktok ?? null,
        youtube: social.youtube ?? null,
      },
    };
  }
}
