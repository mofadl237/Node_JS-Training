import { describe, expect, it } from "vitest";
import { packageMargin } from "@/lib/packageMargin";
import { buildPackageUpdateBody, EMPTY_PACKAGE_FORM } from "@/lib/packageFormValues";

describe("package cost and margin", () => {
  it("shares the margin on selling price, not original price or revenue", () => {
    expect(packageMargin("120", "80", "150")).toEqual({
      discount: "30.00", profit: "40.00", partner: "6.00", owner: "34.00",
    });
    expect(packageMargin("80", "90", null)?.partner).toBe("0.00");
    expect(packageMargin("80", "", null)).toBeNull();
    expect(buildPackageUpdateBody({ ...EMPTY_PACKAGE_FORM, costPrice: "٠" }).costPrice).toBe("0");
  });
});
