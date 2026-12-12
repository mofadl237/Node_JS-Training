import { describe, expect, it } from "vitest";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";

const params = (values: Record<string, string> = {}) =>
  new URLSearchParams(values);

const resolve = (
  method: string,
  segments: string[],
  query = params(),
  body?: unknown,
) => resolveAdminProxyTarget(method, segments, query, body);

describe("G1 admin order proxy registry", () => {
  it("allows the order and payment read endpoints", () => {
    expect(resolve("GET", ["admin-views", "orders"]).ok).toBe(true);
    expect(resolve("GET", ["admin-views", "orders", "order-123"]).ok).toBe(true);
    expect(resolve("GET", ["payments"]).ok).toBe(true);
    expect(resolve("GET", ["shipping-carriers"], params({ isActive: "true" })).ok).toBe(true);
  });

  it("rejects raw order reads and unsupported order methods", () => {
    expect(resolve("GET", ["orders"])).toMatchObject({ ok: false, status: 404 });
    expect(resolve("PATCH", ["orders", "order-123"], params(), { status: "CONFIRMED" })).toMatchObject({
      ok: false,
      status: 404,
    });
    expect(resolve("GET", ["admin-views", "orders", "order-123", "extra"])).toMatchObject({
      ok: false,
      status: 400,
    });
  });

  it("accepts a valid order status body and rejects SHIPPED or unknown fields", () => {
    expect(
      resolve("POST", ["orders", "order-123", "status"], params(), { status: "PREPARING" }).ok,
    ).toBe(true);
    expect(
      resolve("POST", ["orders", "order-123", "status"], params(), { status: "SHIPPED" }),
    ).toMatchObject({ ok: false, status: 400 });
    expect(
      resolve("POST", ["orders", "order-123", "status"], params(), {
        status: "CONFIRMED",
        paymentStatus: "CONFIRMED",
      }),
    ).toMatchObject({ ok: false, status: 400 });
  });

  it("requires a cancellation reason", () => {
    expect(
      resolve("POST", ["orders", "order-123", "status"], params(), { status: "CANCELED" }),
    ).toMatchObject({ ok: false, status: 400 });
    expect(
      resolve("POST", ["orders", "order-123", "status"], params(), {
        status: "CANCELED",
        reason: "Customer request",
      }).ok,
    ).toBe(true);
  });

  it("keeps payment confirm strict and reject reason-bound", () => {
    expect(resolve("POST", ["payments", "pay-12345", "confirm"], params(), {}).ok).toBe(true);
    expect(
      resolve("POST", ["payments", "pay-12345", "confirm"], params(), { status: "CONFIRMED" }),
    ).toMatchObject({ ok: false, status: 400 });
    expect(
      resolve("POST", ["payments", "pay-12345", "reject"], params(), { reason: "Mismatch" }).ok,
    ).toBe(true);
    expect(
      resolve("POST", ["payments", "pay-12345", "reject"], params(), {}),
    ).toMatchObject({ ok: false, status: 400 });
  });

  it("validates shipment creation, transitions and COD settlement", () => {
    const create = {
      orderId: "order-123",
      carrierId: "carrier-123",
      expectedCost: "50.00",
    };
    expect(resolve("POST", ["shipments"], params(), create).ok).toBe(true);
    expect(
      resolve("POST", ["shipments"], params(), { ...create, etaMinDays: 5, etaMaxDays: 2 }),
    ).toMatchObject({ ok: false, status: 400 });
    expect(
      resolve("POST", ["shipments", "ship-1234", "status"], params(), { status: "PICKED_UP" }).ok,
    ).toBe(true);
    expect(
      resolve("POST", ["shipments", "ship-1234", "cod-settlement"], params(), { reference: "COD-1" }).ok,
    ).toBe(true);
    expect(
      resolve("POST", ["shipments", "ship-1234", "cod-settlement"], params(), {}),
    ).toMatchObject({ ok: false, status: 400 });
  });

  it("validates invoice issue and void bodies", () => {
    expect(resolve("POST", ["invoices"], params(), { orderId: "order-123" }).ok).toBe(true);
    expect(
      resolve("POST", ["invoices"], params(), { orderId: "order-123", total: "10" }),
    ).toMatchObject({ ok: false, status: 400 });
    expect(resolve("POST", ["invoices", "inv-12345", "void"], params(), { reason: "Wrong" }).ok).toBe(true);
    expect(
      resolve("POST", ["invoices", "inv-12345", "void"], params(), {}),
    ).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects invalid pagination and date ranges", () => {
    expect(resolve("GET", ["admin-views", "orders"], params({ page: "0" }))).toMatchObject({
      ok: false,
      status: 400,
    });
    expect(
      resolve(
        "GET",
        ["admin-views", "orders"],
        params({
          createdFrom: "2026-12-10T00:00:00.000Z",
          createdTo: "2026-12-01T00:00:00.000Z",
        }),
      ),
    ).toMatchObject({ ok: false, status: 400 });
  });
});
