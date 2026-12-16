import { describe, expect, it } from "vitest";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";

const resolve = (method: string, segments: string[], body?: unknown) =>
  resolveAdminProxyTarget(method, segments, new URLSearchParams(), body);

const body = {
  baseCost: "42.50",
  etaMinDays: 2,
  etaMaxDays: 5,
  isActive: true,
};

describe("admin shipping pricing proxy", () => {
  it("resolves the state read and base write", () => {
    expect(resolve("GET", ["shipping-pricing"])).toMatchObject({
      ok: true,
      target: { method: "GET", path: "/shipping-pricing" },
    });
    expect(resolve("PUT", ["shipping-pricing", "base"], body)).toMatchObject({
      ok: true,
      target: { method: "PUT", path: "/shipping-pricing/base", body },
    });
  });

  it("resolves governorate overrides with short source ids", () => {
    expect(
      resolve("PUT", ["shipping-pricing", "overrides", "EG01"], body),
    ).toMatchObject({
      ok: true,
      target: {
        method: "PUT",
        path: "/shipping-pricing/overrides/EG01",
        body,
      },
    });
  });

  it("rejects invalid ids, amounts, and eta ranges", () => {
    expect(
      resolve("PUT", ["shipping-pricing", "overrides", "x".repeat(65)], body),
    ).toMatchObject({ ok: false, status: 400, code: "VALIDATION_ERROR" });
    expect(
      resolve("PUT", ["shipping-pricing", "base"], { ...body, baseCost: "-1" }),
    ).toMatchObject({ ok: false, status: 400, code: "VALIDATION_ERROR" });
    expect(
      resolve("PUT", ["shipping-pricing", "base"], { ...body, etaMinDays: 8 }),
    ).toMatchObject({ ok: false, status: 400, code: "VALIDATION_ERROR" });
  });
});
