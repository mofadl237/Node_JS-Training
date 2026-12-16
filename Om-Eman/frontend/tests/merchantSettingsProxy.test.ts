import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { adminRoutes } from "@/lib/server/admin/routeTable";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";
import { dashboardNavLinks } from "@/components/Dashboard/data/dashboardNavLinks";
import { canAccess, canManageCommerceSettings } from "@/lib/dashboardRoles";

const resolve = (method: string, segments: string[], body?: unknown, query = "") =>
  resolveAdminProxyTarget(method, segments, new URLSearchParams(query), body);

const incentive = { enabled: true, type: "PERCENTAGE", value: "10" };

describe("G6b merchant-settings proxy allowlist", () => {
  it("resolves the list and a single key", () => {
    expect(resolve("GET", ["merchant-settings"])).toMatchObject({
      ok: true,
      target: { method: "GET", path: "/merchant-settings" },
    });
    expect(resolve("GET", ["merchant-settings", "FREE_SHIPPING_THRESHOLD"])).toMatchObject({
      ok: true,
      target: { path: "/merchant-settings/FREE_SHIPPING_THRESHOLD" },
    });
  });

  it("rejects unknown keys and any query string", () => {
    expect(resolve("GET", ["merchant-settings", "TAX_RATE"])).toMatchObject({ ok: false, status: 400 });
    expect(resolve("GET", ["merchant-settings"], undefined, "x=1")).toMatchObject({ ok: false, status: 400 });
  });

  it("forwards a valid PUT as the canonical payload", () => {
    const result = resolve("PUT", ["merchant-settings", "ONLINE_PAYMENT_INCENTIVES"], {
      value: { product: incentive },
      reason: "winter offer",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.target.method).toBe("PUT");
      expect(result.target.path).toBe("/merchant-settings/ONLINE_PAYMENT_INCENTIVES");
      expect(result.target.body).toMatchObject({
        value: { product: { enabled: true, type: "PERCENTAGE", value: "10.0000", productIds: [] } },
        reason: "winter offer",
      });
    }
  });

  it("rejects bodies the backend would reject (no round trip needed)", () => {
    const put = (key: string, body: unknown) => resolve("PUT", ["merchant-settings", key], body);
    expect(put("ONLINE_PAYMENT_INCENTIVES", { value: { product: { enabled: true, type: "PERCENTAGE", value: "0" } } }).ok).toBe(false);
    expect(put("ONLINE_PAYMENT_INCENTIVES", { value: { product: incentive, configVersion: "mine" } }).ok).toBe(false);
    expect(put("ONLINE_PAYMENT_INCENTIVES", { value: {} }).ok).toBe(false);
    expect(put("ONLINE_PAYMENT_INCENTIVES", { value: { product: incentive }, extra: 1 }).ok).toBe(false);
    expect(put("FREE_SHIPPING_THRESHOLD", { value: { enabled: true } }).ok).toBe(false);
    expect(put("PRODUCT_FREE_SHIPPING", { value: { enabled: true } }).ok).toBe(false);
    expect(put("PRODUCT_FREE_SHIPPING", { value: { enabled: true, productIds: ["p1"] } }).ok).toBe(true);
    expect(put("FREE_SHIPPING_THRESHOLD", { value: { enabled: false } }).ok).toBe(true);
    expect(put("TAX_RATE", { value: {} }).ok).toBe(false);
  });

  it("keeps PUT limited to merchant-settings and adds no DELETE/PATCH for it", () => {
    const putRoutes = adminRoutes.filter(
      (route) => route.method === "PUT" && route.segments[0] === "merchant-settings",
    );
    expect(putRoutes).toHaveLength(1);
    expect(putRoutes[0]?.segments).toEqual(["merchant-settings", ":key"]);
    expect(
      adminRoutes.filter((route) => route.segments[0] === "merchant-settings").map((route) => route.method).sort(),
    ).toEqual(["GET", "GET", "PUT"]);
    expect(resolve("DELETE", ["merchant-settings", "PRODUCT_FREE_SHIPPING"])).toMatchObject({ ok: false, status: 404 });
    expect(resolve("PATCH", ["merchant-settings", "PRODUCT_FREE_SHIPPING"], {})).toMatchObject({ ok: false, status: 404 });
    expect(resolve("PUT", ["orders", "x"], {})).toMatchObject({ ok: false, status: 404 });
    expect(resolve("PUT", ["system-settings", "x"], {})).toMatchObject({ ok: false, status: 404 });
  });

  it("wires PUT through the same-origin write handler and skips storefront revalidation", () => {
    const route = readFileSync(path.join(process.cwd(), "app/api/admin/[...path]/route.ts"), "utf8");
    expect(route).toContain('export const PUT');
    expect(route).toContain('handleWrite(request, context, "PUT")');
    const revalidation = readFileSync(path.join(process.cwd(), "lib/server/adminWriteRevalidation.ts"), "utf8");
    expect(revalidation).toContain('path.startsWith("/merchant-settings")');
  });
});

describe("G6b access", () => {
  it("shows the nav item and allows the page to OWNER/ADMIN only", () => {
    const link = dashboardNavLinks.find((entry) => entry.id === "commerce-settings");
    expect(link).toBeDefined();
    expect(link?.isAvailable).toBe(true);
    if (link) {
      expect(canAccess("OWNER", link)).toBe(true);
      expect(canAccess("ADMIN", link)).toBe(true);
      expect(canAccess("STAFF", link)).toBe(false);
    }
    expect(canManageCommerceSettings("OWNER")).toBe(true);
    expect(canManageCommerceSettings("ADMIN")).toBe(true);
    expect(canManageCommerceSettings("STAFF")).toBe(false);
  });
});
