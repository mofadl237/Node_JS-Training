import type {
  IAdminPackageRow,
  ICreatePackagePayload,
  IUpdatePackagePayload,
} from "@/interface";
import type { TPackageForm } from "@/validation/adminPackageForm";
import { normalizeArabicDigits, normalizeDecimalInput } from "./normalizeDigits";

const asText = (value: unknown): string => (typeof value === "string" ? value : "");

export const nullableText = (value: unknown): string | null => {
  const text = asText(value).trim();
  return text || null;
};

const nullableDecimal = (value: string | null | undefined): string | null => {
  const text = typeof value === "string" ? normalizeDecimalInput(value) : "";
  return text || null;
};

export const normalizeSku = (value: unknown): string =>
  normalizeArabicDigits(asText(value)).trim().toUpperCase();

export const normalizeBarcode = (value: unknown): string =>
  normalizeArabicDigits(asText(value)).trim();

export const sortOrderValue = (value: unknown): number => {
  if (typeof value === "number") return value;
  const parsed = Number.parseInt(typeof value === "string" ? value : "", 10);
  return Number.isNaN(parsed) ? -1 : parsed;
};

export const toIsoDateTime = (value: string | null | undefined): string | null => {
  const text = nullableText(value);
  if (!text) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : date.toISOString();
};

export const toDateTimeLocalValue = (value: string | null): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

export const EMPTY_PACKAGE_FORM: TPackageForm = {
  productId: "",
  sku: "",
  barcode: "",
  nameAr: "",
  nameEn: "",
  sizeValue: "",
  sizeUnit: "PIECE",
  sellingPrice: "",
  costPrice: null,
  compareAtPrice: "",
  saleEndsAt: "",
  stockStatus: "IN_STOCK",
  isActive: false,
  isPublished: false,
  sortOrder: 0,
};

export const packageToFormValues = (row: IAdminPackageRow): TPackageForm => ({
  ...EMPTY_PACKAGE_FORM,
  productId: row.productId,
  sku: row.sku,
  barcode: row.barcode ?? "",
  nameAr: row.nameAr ?? "",
  nameEn: row.nameEn ?? "",
  sizeValue: row.sizeValue,
  sizeUnit: row.sizeUnit,
  sellingPrice: row.sellingPrice,
  costPrice: row.costPrice ?? null,
  compareAtPrice: row.compareAtPrice ?? "",
  saleEndsAt: toDateTimeLocalValue(row.saleEndsAt),
  stockStatus: row.stockStatus,
  isActive: row.isPublished,
  isPublished: row.isPublished,
  sortOrder: row.sortOrder,
});

export const buildPackageCreateBody = (values: TPackageForm): ICreatePackagePayload => ({
  productId: values.productId,
  sku: normalizeSku(values.sku),
  barcode: nullableText(normalizeBarcode(values.barcode)),
  nameAr: nullableText(values.nameAr),
  nameEn: nullableText(values.nameEn),
  sizeValue: normalizeDecimalInput(values.sizeValue),
  sizeUnit: values.sizeUnit,
  sellingPrice: normalizeDecimalInput(values.sellingPrice),
  costPrice: nullableDecimal(values.costPrice),
  compareAtPrice: nullableDecimal(values.compareAtPrice),
  saleEndsAt: toIsoDateTime(values.saleEndsAt),
  stockStatus: values.stockStatus,
  isActive: values.isPublished,
  isPublished: values.isPublished,
  sortOrder: values.sortOrder,
});

export const buildPackageUpdateBody = (values: TPackageForm): IUpdatePackagePayload => ({
  sku: normalizeSku(values.sku),
  barcode: nullableText(normalizeBarcode(values.barcode)),
  nameAr: nullableText(values.nameAr),
  nameEn: nullableText(values.nameEn),
  sizeValue: normalizeDecimalInput(values.sizeValue),
  sizeUnit: values.sizeUnit,
  sellingPrice: normalizeDecimalInput(values.sellingPrice),
  costPrice: nullableDecimal(values.costPrice),
  compareAtPrice: nullableDecimal(values.compareAtPrice),
  saleEndsAt: toIsoDateTime(values.saleEndsAt),
  stockStatus: values.stockStatus,
  isActive: values.isPublished,
  isPublished: values.isPublished,
  sortOrder: values.sortOrder,
});
