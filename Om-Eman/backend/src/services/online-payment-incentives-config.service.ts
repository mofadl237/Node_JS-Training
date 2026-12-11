import { Prisma } from "@prisma/client";
import type { ITransactionClient } from "./document-number.service.js";

export type TOnlineIncentiveType = "PERCENTAGE" | "FIXED_AMOUNT";
export type TIncentiveConfigStatus = "MISSING" | "INVALID" | "DISABLED" | "OK";

export interface IOnlineIncentiveEligibility {
  productIds: readonly string[];
  productPackageIds: readonly string[];
  categoryIds: readonly string[];
  subcategoryIds: readonly string[];
  excludeProductIds: readonly string[];
  excludeProductPackageIds: readonly string[];
  excludeCategoryIds: readonly string[];
  excludeSubcategoryIds: readonly string[];
}

export interface IOnlineIncentiveConfig {
  type: TOnlineIncentiveType;
  value: Prisma.Decimal;
  minOrderSubtotal: Prisma.Decimal | null;
  maxDiscountAmount: Prisma.Decimal | null;
  startsAt: Date | null;
  endsAt: Date | null;
  eligibility: IOnlineIncentiveEligibility | null;
}

export interface IIncentiveConfigState {
  status: TIncentiveConfigStatus;
  config: IOnlineIncentiveConfig | null;
}

export interface IOnlinePaymentIncentivesConfig {
  product: IIncentiveConfigState;
  shipping: IIncentiveConfigState;
  configVersion: string | null;
}

const INVALID = Symbol("invalid");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readDecimal(value: unknown): Prisma.Decimal | typeof INVALID {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Prisma.Decimal(value.toString());
  }
  if (typeof value === "string" && value.trim() !== "") {
    try {
      const parsed = new Prisma.Decimal(value.trim());
      return parsed.isFinite() ? parsed : INVALID;
    } catch {
      return INVALID;
    }
  }
  return INVALID;
}

function readNonNegativeDecimal(
  value: unknown,
): Prisma.Decimal | null | typeof INVALID {
  if (value === undefined || value === null) return null;
  const parsed = readDecimal(value);
  if (parsed === INVALID || parsed.isNegative()) return INVALID;
  return parsed;
}

function readStringArray(value: unknown): string[] | typeof INVALID {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return INVALID;
  const entries: string[] = [];
  for (const entry of value) {
    if (typeof entry !== "string" || entry.trim() === "") return INVALID;
    entries.push(entry.trim());
  }
  return entries;
}

function readDate(value: unknown): Date | null | typeof INVALID {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return INVALID;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? INVALID : parsed;
}

function readEligibility(
  value: Record<string, unknown>,
): IOnlineIncentiveEligibility | null | typeof INVALID {
  const productIds = readStringArray(value.productIds);
  const productPackageIds = readStringArray(value.productPackageIds);
  const categoryIds = readStringArray(value.categoryIds);
  const subcategoryIds = readStringArray(value.subcategoryIds);
  const excludeProductIds = readStringArray(value.excludeProductIds);
  const excludeProductPackageIds = readStringArray(
    value.excludeProductPackageIds,
  );
  const excludeCategoryIds = readStringArray(value.excludeCategoryIds);
  const excludeSubcategoryIds = readStringArray(
    value.excludeSubcategoryIds,
  );
  if (
    productIds === INVALID ||
    productPackageIds === INVALID ||
    categoryIds === INVALID ||
    subcategoryIds === INVALID ||
    excludeProductIds === INVALID ||
    excludeProductPackageIds === INVALID ||
    excludeCategoryIds === INVALID ||
    excludeSubcategoryIds === INVALID
  ) {
    return INVALID;
  }
  const hasInclude =
    productIds.length > 0 ||
    productPackageIds.length > 0 ||
    categoryIds.length > 0 ||
    subcategoryIds.length > 0;
  const hasExclude =
    excludeProductIds.length > 0 ||
    excludeProductPackageIds.length > 0 ||
    excludeCategoryIds.length > 0 ||
    excludeSubcategoryIds.length > 0;
  return hasInclude || hasExclude
    ? {
        productIds,
        productPackageIds,
        categoryIds,
        subcategoryIds,
        excludeProductIds,
        excludeProductPackageIds,
        excludeCategoryIds,
        excludeSubcategoryIds,
      }
    : null;
}

function parseType(value: unknown): TOnlineIncentiveType | typeof INVALID {
  if (typeof value !== "string") return INVALID;
  const normalized = value.trim().toUpperCase();
  if (normalized === "PERCENTAGE") return "PERCENTAGE";
  if (normalized === "FIXED" || normalized === "FIXED_AMOUNT") {
    return "FIXED_AMOUNT";
  }
  return INVALID;
}

function parseIncentive(value: unknown): IIncentiveConfigState {
  if (value === undefined || value === null) {
    return { status: "MISSING", config: null };
  }
  if (!isRecord(value)) {
    return { status: "INVALID", config: null };
  }
  if (value.enabled === false) {
    return { status: "DISABLED", config: null };
  }
  if (value.enabled !== true) {
    return { status: "INVALID", config: null };
  }

  const type = parseType(value.type);
  const amount = readDecimal(value.value);
  if (type === INVALID || amount === INVALID || amount.isNegative()) {
    return { status: "INVALID", config: null };
  }
  if (type === "PERCENTAGE" && amount.greaterThan(100)) {
    return { status: "INVALID", config: null };
  }

  const minOrderSubtotal = readNonNegativeDecimal(value.minOrderSubtotal);
  const maxDiscountAmount = readNonNegativeDecimal(value.maxDiscountAmount);
  const startsAt = readDate(value.startsAt);
  const endsAt = readDate(value.endsAt);
  if (
    minOrderSubtotal === INVALID ||
    maxDiscountAmount === INVALID ||
    startsAt === INVALID ||
    endsAt === INVALID
  ) {
    return { status: "INVALID", config: null };
  }
  if (startsAt !== null && endsAt !== null && startsAt >= endsAt) {
    return { status: "INVALID", config: null };
  }

  const eligibility = readEligibility(value);
  if (eligibility === INVALID) {
    return { status: "INVALID", config: null };
  }

  return {
    status: "OK",
    config: {
      type,
      value: amount,
      minOrderSubtotal,
      maxDiscountAmount,
      startsAt,
      endsAt,
      eligibility,
    },
  };
}

export function parseOnlinePaymentIncentivesConfig(
  raw: unknown,
): IOnlinePaymentIncentivesConfig {
  if (raw === undefined || raw === null) {
    return {
      product: { status: "MISSING", config: null },
      shipping: { status: "MISSING", config: null },
      configVersion: null,
    };
  }
  if (!isRecord(raw)) {
    return {
      product: { status: "INVALID", config: null },
      shipping: { status: "INVALID", config: null },
      configVersion: null,
    };
  }
  const version =
    typeof raw.configVersion === "string" && raw.configVersion.trim() !== ""
      ? raw.configVersion.trim()
      : typeof raw.version === "string" && raw.version.trim() !== ""
        ? raw.version.trim()
        : null;

  return {
    product: parseIncentive(raw.product),
    shipping: parseIncentive(raw.shipping),
    configVersion: version,
  };
}

export async function loadOnlinePaymentIncentivesConfig(
  tx: ITransactionClient,
): Promise<IOnlinePaymentIncentivesConfig> {
  const row = await tx.systemSetting.findUnique({
    where: { key: "ONLINE_PAYMENT_INCENTIVES" },
    select: { value: true, updatedAt: true },
  });
  const parsed = parseOnlinePaymentIncentivesConfig(row?.value);
  return {
    ...parsed,
    configVersion:
      parsed.configVersion ?? row?.updatedAt.toISOString() ?? null,
  };
}
