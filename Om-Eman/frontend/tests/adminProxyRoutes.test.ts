import { describe, expect, it } from "vitest";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";

const resolve = (method: string, segments: string[], query = "") =>
  resolveAdminProxyTarget(method, segments, new URLSearchParams(query));

describe("resolveAdminProxyTarget", () => {
  it("resolves product and package collections with defaults", () => {
    const product = resolve("GET", ["products"]);
    const pkg = resolve("GET", ["product-packages"]);

    expect(product.ok).toBe(true);
    expect(pkg.ok).toBe(true);
    if (product.ok) {
      const url = new URL(product.target.path, "http://localhost");
      expect(url.pathname).toBe("/products");
      expect(url.searchParams.get("page")).toBe("1");
      expect(url.searchParams.get("limit")).toBe("20");
    }
    if (pkg.ok) {
      const url = new URL(pkg.target.path, "http://localhost");
      expect(url.pathname).toBe("/product-packages");
      expect(url.searchParams.get("sortBy")).toBe("createdAt");
    }
  });

  it("resolves a product by id", () => {
    const result = resolve("GET", ["products", "cmwjlh1c8001b8cuy58gaezic"]);

    expect(result).toMatchObject({
      ok: true,
      target: { method: "GET", path: "/products/cmwjlh1c8001b8cuy58gaezic" },
    });
  });

  it("rejects invalid ids", () => {
    expect(resolve("GET", ["products", "short"])).toMatchObject({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });

  it("rejects unknown and overlong routes", () => {
    expect(resolve("GET", ["orders"])).toMatchObject({
      ok: false,
      status: 404,
      code: "ROUTE_NOT_ALLOWED",
    });
    expect(resolve("GET", ["products", "cmwjlh1c8001b8cuy58gaezic", "extra"])).toMatchObject({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });

  it("rejects invalid product query values", () => {
    expect(resolve("GET", ["products"], "page=0")).toMatchObject({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });
});
