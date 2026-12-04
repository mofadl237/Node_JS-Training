import { describe, expect, it } from "vitest";
import type { FieldErrors } from "react-hook-form";
import {
  conflictFieldFromError,
  firstInvalidPackageField,
} from "@/lib/packageFormErrors";
import type { TPackageForm } from "@/validation/adminPackageForm";

describe("packageFormErrors", () => {
  it("reads conflict fields from backend errors", () => {
    expect(conflictFieldFromError({ status: 409, message: "", code: "CONFLICT", field: "sku" })).toBe(
      "sku",
    );
    expect(
      conflictFieldFromError({ status: 409, message: "", code: "CONFLICT_BARCODE" }),
    ).toBe("barcode");
  });

  it("ignores unrelated errors", () => {
    expect(conflictFieldFromError(new Error("network"))).toBeNull();
    expect(conflictFieldFromError({ status: 400, message: "", code: "VALIDATION_ERROR" })).toBeNull();
    expect(
      conflictFieldFromError({ status: 409, message: "", code: "CONFLICT", field: "nameAr" }),
    ).toBeNull();
  });

  it("returns the first invalid field by focus order", () => {
    const errors: FieldErrors<TPackageForm> = {
      compareAtPrice: { type: "custom" },
      sku: { type: "required" },
      barcode: { type: "required" },
    };

    expect(firstInvalidPackageField(errors)).toBe("sku");
    expect(firstInvalidPackageField({})).toBeNull();
  });
});
