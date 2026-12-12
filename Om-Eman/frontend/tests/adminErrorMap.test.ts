import { describe, expect, it } from "vitest";
import { resolveAdminErrorKey } from "@/lib/adminError";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

const HANDOFF_CODES = [
  "ORDER_CANCEL_REASON_REQUIRED",
  "ORDER_NOT_FOUND",
  "ORDER_INVALID_STATUS_TRANSITION",
  "ORDER_STATUS_UNCHANGED",
  "ORDER_HAS_ACTIVE_SHIPMENT",
  "ORDER_SHIPPED_REQUIRES_SHIPMENT",
  "PAYMENT_REJECTION_REASON_REQUIRED",
  "PAYMENT_NOT_FOUND",
  "PAYMENT_INVALID_METHOD",
  "PAYMENT_ALREADY_CONFIRMED",
  "PAYMENT_NOT_REVIEWABLE",
  "PAYMENT_REVIEW_CONFLICT",
  "ORDER_CANCELED",
  "SHIPPING_CARRIER_NOT_FOUND",
  "ORDER_NOT_PREPARING",
  "SHIPMENT_ACTIVE_EXISTS",
  "SHIPMENT_NOT_FOUND",
  "SHIPMENT_STATUS_UNCHANGED",
  "SHIPMENT_INVALID_STATUS_TRANSITION",
  "SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED",
  "COD_REFERENCE_REQUIRED",
  "SHIPMENT_NOT_DELIVERED",
  "COD_ALREADY_SETTLED",
  "SHIPMENT_COD_AMOUNT_MISSING",
  "ORDER_PAYMENT_NOT_COD",
  "COD_PAYMENT_ALREADY_CONFIRMED",
  "COD_PAYMENT_NOT_PENDING",
  "INVOICE_CUSTOMER_NAME_MISSING",
  "INVOICE_CUSTOMER_PHONE_MISSING",
  "ORDER_NOT_INVOICEABLE",
  "INVOICE_PAYMENT_NOT_CONFIRMED",
  "INVOICE_ALREADY_ISSUED",
  "INVOICE_VOID_REASON_REQUIRED",
  "INVOICE_NOT_FOUND",
  "INVOICE_ALREADY_VOID",
];

const valueAt = (source: unknown, key: string): unknown =>
  key
    .split(".")
    .reduce<unknown>(
      (value, part) =>
        typeof value === "object" && value !== null
          ? (value as Record<string, unknown>)[part]
          : undefined,
      source,
    );

describe("G1 admin order error map", () => {
  it("maps every Day 14 handoff code to a translated message", () => {
    for (const code of HANDOFF_CODES) {
      const key = resolveAdminErrorKey({ status: 409, message: "", code });
      expect(key, code).not.toBe("dashboard.errors.unexpected");
      expect(typeof valueAt(ar, key), `${code} ar`).toBe("string");
      expect(typeof valueAt(en, key), `${code} en`).toBe("string");
    }
  });

  it("keeps the generic fallbacks for unknown codes", () => {
    expect(resolveAdminErrorKey({ status: 409, message: "", code: "SOMETHING_NEW" })).toBe(
      "dashboard.errors.unexpected",
    );
    expect(resolveAdminErrorKey({ status: 0, message: "", code: "ANY" })).toBe(
      "dashboard.errors.network",
    );
  });
});
