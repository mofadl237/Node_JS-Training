import { describe, expect, it } from "vitest";
import { buildPackageCreateBody, EMPTY_PACKAGE_FORM } from "@/lib/packageFormValues";
import {
  packageCreatePayloadSchema,
  type TPackageForm,
} from "@/validation/adminPackageForm";

const values: TPackageForm = {
  ...EMPTY_PACKAGE_FORM,
  productId: "prod-123",
  sku: "sku-100",
  sizeValue: "100",
  sellingPrice: "120.00",
  compareAtPrice: "150.00",
  isPublished: true,
};

describe("packageCreatePayloadSchema", () => {
  it("accepts a normalized package body", () => {
    const result = packageCreatePayloadSchema.safeParse(buildPackageCreateBody(values));

    expect(result.success).toBe(true);
  });

  it("normalizes Arabic digits and SKU text before validation", () => {
    const body = buildPackageCreateBody({
      ...values,
      sku: "sku-١٠٠",
      sizeValue: "١٠٠",
      sellingPrice: "١٢٠٫٥٠",
      compareAtPrice: "١٥٠",
    });
    const result = packageCreatePayloadSchema.safeParse(body);

    expect(result.success).toBe(true);
    expect(body).toMatchObject({
      sku: "SKU-100",
      sizeValue: "100",
      sellingPrice: "120.50",
      compareAtPrice: "150",
    });
  });

  it("rejects a compareAtPrice that is not greater than sellingPrice", () => {
    const result = packageCreatePayloadSchema.safeParse(
      buildPackageCreateBody({ ...values, compareAtPrice: "120.00" }),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["compareAtPrice"]);
      expect(result.error.issues[0]?.message).toBe("dashboard.validation.priceOrder");
    }
  });

  it("allows a missing compareAtPrice", () => {
    const result = packageCreatePayloadSchema.safeParse(
      buildPackageCreateBody({ ...values, compareAtPrice: "" }),
    );

    expect(result.success).toBe(true);
  });

  it("rejects an invalid price format", () => {
    const result = packageCreatePayloadSchema.safeParse(
      buildPackageCreateBody({ ...values, sellingPrice: "0" }),
    );

    expect(result.success).toBe(false);
  });
});
