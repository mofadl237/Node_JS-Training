import { describe, expect, it } from "vitest";
import type { IOrderSummary, TOrderStatus } from "@/interface";
import { canIssueInvoice, canVoidInvoice } from "@/lib/invoiceActionRules";
import { adminInvoiceIssueBodySchema, adminInvoiceVoidBodySchema } from "@/validation/adminInvoiceActions";

describe("G4 invoice eligibility", () => {
  const order: Pick<IOrderSummary, "status" | "paymentStatus"> = { status: "DELIVERED", paymentStatus: "CONFIRMED" };

  it("issues only after payment confirmation in an invoiceable order status", () => {
    const eligible: TOrderStatus[] = ["CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"];
    const ineligible: TOrderStatus[] = ["RECEIVED", "CANCELED", "FAILED_DELIVERY"];
    for (const status of eligible) expect(canIssueInvoice("ADMIN", { ...order, status }, null), status).toBe(true);
    for (const status of ineligible) expect(canIssueInvoice("ADMIN", { ...order, status }, null), status).toBe(false);
    for (const paymentStatus of ["PENDING", "PROOF_UPLOADED", "REJECTED", "CANCELED"] as const) {
      expect(canIssueInvoice("OWNER", { ...order, paymentStatus }, null), paymentStatus).toBe(false);
    }
  });

  it("allows replacement after VOID, prevents duplicate issued invoices, and restricts writes by role", () => {
    expect(canIssueInvoice("OWNER", order, "VOID")).toBe(true);
    expect(canIssueInvoice("OWNER", order, "ISSUED")).toBe(false);
    expect(canIssueInvoice("STAFF", order, null)).toBe(false);
    expect(canVoidInvoice("ADMIN", "ISSUED")).toBe(true);
    expect(canVoidInvoice("ADMIN", "VOID")).toBe(false);
    expect(canVoidInvoice("OWNER", null)).toBe(false);
    expect(canVoidInvoice("STAFF", "ISSUED")).toBe(false);
  });
});

describe("G4 invoice action payloads", () => {
  it("leaves invoice number, payment and totals under backend control", () => {
    const orderId = "order-0001";
    expect(adminInvoiceIssueBodySchema.parse({ orderId })).toEqual({ orderId });
    expect(adminInvoiceIssueBodySchema.safeParse({ orderId, invoiceNumber: "INV-1" }).success).toBe(false);
    expect(adminInvoiceIssueBodySchema.safeParse({ orderId, grandTotal: "1" }).success).toBe(false);
  });

  it("requires a nonblank trimmed void reason of at most 1000 characters", () => {
    expect(adminInvoiceVoidBodySchema.parse({ reason: "  Incorrect buyer details  " })).toEqual({ reason: "Incorrect buyer details" });
    expect(adminInvoiceVoidBodySchema.safeParse({ reason: "x".repeat(1000) }).success).toBe(true);
    for (const reason of ["", " \n ", "x".repeat(1001)]) {
      expect(adminInvoiceVoidBodySchema.safeParse({ reason }).success).toBe(false);
    }
  });
});
