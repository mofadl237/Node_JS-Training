import { describe, expect, it } from "vitest";
import { buildReadiness, packageRow } from "./fixtures/productReadinessFixtures";

const statesOf = (checks: ReturnType<typeof buildReadiness>["checks"]) =>
  Object.fromEntries(checks.map((check) => [check.id, check.state]));

describe("buildProductReadiness", () => {
  it("all-pass marks the product visible", () => {
    const result = buildReadiness({});

    expect(result.isVisible).toBe(true);
    expect(result.blockingCount).toBe(0);
    expect(result.advisoryCount).toBe(0);
    expect(result.checks.every((check) => check.state === "pass")).toBe(true);
  });

  it("DRAFT fails the status check", () => {
    expect(statesOf(buildReadiness({ product: { status: "DRAFT" } }).checks).status).toBe("fail");
  });

  it("a future publish date fails the publish window", () => {
    const result = buildReadiness({
      product: { publishedAt: "2026-02-01T00:00:00.000Z" },
    });

    expect(statesOf(result.checks).publishWindow).toBe("fail");
  });

  it("no packages fails package and selling price", () => {
    const states = statesOf(buildReadiness({ packages: [] }).checks);

    expect(states.package).toBe("fail");
    expect(states.sellingPrice).toBe("fail");
  });

  it("an unpublished package fails the package check", () => {
    const result = buildReadiness({ packages: [packageRow({ isPublished: false })] });

    expect(statesOf(result.checks).package).toBe("fail");
  });

  it("an empty selling price fails the price check", () => {
    const result = buildReadiness({ packages: [packageRow({ sellingPrice: "" })] });

    expect(statesOf(result.checks).sellingPrice).toBe("fail");
  });

  it("an inactive subcategory fails its check", () => {
    const result = buildReadiness({ subcategory: { isActive: false } });

    expect(statesOf(result.checks).subcategory).toBe("fail");
  });

  it("an inactive category fails its check", () => {
    const result = buildReadiness({ category: { isActive: false } });

    expect(statesOf(result.checks).category).toBe("fail");
  });

  it("a missing image is advisory only and does not hide the product", () => {
    const result = buildReadiness({ hasImage: false });

    expect(result.isVisible).toBe(true);
    expect(result.blockingCount).toBe(0);
    expect(result.advisoryCount).toBe(1);
    expect(statesOf(result.checks).image).toBe("advisory");
  });

  it("returns the expected fix links", () => {
    const result = buildReadiness({ product: { status: "DRAFT" } });
    const links = Object.fromEntries(
      result.checks.map((check) => [check.id, check.fixHref]),
    );

    expect(links).toMatchObject({
      status: "/dashboard/products/prod-123/edit",
      publishWindow: "/dashboard/products/prod-123/edit",
      package: "/dashboard/products/prod-123/packages",
      sellingPrice: "/dashboard/products/prod-123/packages",
      subcategory: "/dashboard/products/prod-123/edit",
      category: "/dashboard/categories",
      image: "/dashboard/products/prod-123/images",
    });
  });
});
