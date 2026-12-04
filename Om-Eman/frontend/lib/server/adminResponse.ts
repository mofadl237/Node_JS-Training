import { NextResponse } from "next/server";
import type { IPaginationMeta } from "@/interface";

export type TAdminErrorField = "slug" | "sku" | "barcode";

export interface IAdminFailureInput {
  status: number;
  code: string;
  message?: string;
  path?: string;
}

export interface INormalizedAdminFailure {
  status: number;
  code: string;
  field?: TAdminErrorField;
}

const ERROR_FIELDS: readonly TAdminErrorField[] = ["slug", "sku", "barcode"];

const fieldFromMessage = (message?: string): TAdminErrorField | undefined => {
  if (!message) return undefined;
  const lower = message.toLowerCase();
  return ERROR_FIELDS.find((field) => lower.includes(field));
};

export const normalizeAdminStatus = (status: number): number => {
  if (status >= 400 && status <= 599) return status;
  return status === 0 ? 503 : 500;
};

export const normalizeAdminFailure = (
  failure: IAdminFailureInput,
): INormalizedAdminFailure => {
  const message = failure.message ?? "";
  const isConflictOrValidation =
    failure.code === "CONFLICT" || failure.code === "VALIDATION_ERROR";
  const field = isConflictOrValidation ? fieldFromMessage(message) : undefined;

  if (field === "sku" || field === "barcode") {
    return { status: failure.status, code: `CONFLICT_${field.toUpperCase()}`, field };
  }
  if (isConflictOrValidation && field === "slug") {
    return { status: failure.status, code: failure.code, field };
  }
  if (/check constraint|compareAtPrice_gt_sellingPrice/i.test(message)) {
    return { status: 400, code: "CHECK_VIOLATION" };
  }
  if (
    failure.code === "PRODUCTPACKAGE_NOT_FOUND" ||
    (failure.status === 404 && failure.path?.startsWith("/product-packages"))
  ) {
    return { status: failure.status, code: "PACKAGE_NOT_FOUND" };
  }
  return { status: failure.status, code: failure.code };
};

export const adminErrorResponse = (
  status: number,
  code: string,
  field?: TAdminErrorField,
): NextResponse =>
  NextResponse.json(
    {
      success: false,
      message: "",
      code,
      ...(field ? { field } : {}),
    },
    { status: normalizeAdminStatus(status) },
  );

export const adminSuccessResponse = <T>(
  data: T,
  meta?: IPaginationMeta,
): NextResponse =>
  NextResponse.json({
    success: true,
    message: "",
    data,
    ...(meta ? { meta } : {}),
  });
