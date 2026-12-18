import type { FieldErrors, FieldPath } from "react-hook-form";
import { isApiError } from "./apiError";
import type { TPackageForm } from "@/validation/adminPackageForm";

const CONFLICT_FIELDS = ["sku", "barcode"] as const;
export type TPackageConflictField = (typeof CONFLICT_FIELDS)[number];

const FIELD_FOCUS_ORDER: readonly FieldPath<TPackageForm>[] = [
  "sku",
  "barcode",
  "nameAr",
  "nameEn",
  "sizeValue",
  "sizeUnit",
  "sellingPrice",
  "costPrice",
  "compareAtPrice",
  "saleEndsAt",
  "stockStatus",
  "sortOrder",
];

const isConflictField = (value: string | undefined): value is TPackageConflictField =>
  CONFLICT_FIELDS.some((field) => field === value);

export const conflictFieldFromError = (error: unknown): TPackageConflictField | null => {
  if (!isApiError(error)) return null;
  if (isConflictField(error.field)) return error.field;
  if (error.code === "CONFLICT_SKU") return "sku";
  if (error.code === "CONFLICT_BARCODE") return "barcode";
  return null;
};

export const firstInvalidPackageField = (
  errors: FieldErrors<TPackageForm>,
): FieldPath<TPackageForm> | null =>
  FIELD_FOCUS_ORDER.find((field) => Boolean(errors[field])) ?? null;
