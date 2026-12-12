import { describe, expect, it } from "vitest";
import {
  adminOrderItemSchema,
  adminOrderPaymentSchema,
  adminShipmentSchema,
} from "@/validation/adminOrderParts";
import { adminInvoiceSchema } from "@/validation/adminInvoice";
import {
  adminOrderStatusBodySchema,
} from "@/validation/adminOrderActions";
import { adminShipmentCreateBodySchema } from "@/validation/adminShipmentActions";

const iso = "2026-12-10T10:00:00.000Z";

const item = {
  id: "item-123",
  productId: null,
  productPackageId: null,
  productNameArSnapshot: "منتج",
  productNameEnSnapshot: "Product",
  packageNameArSnapshot: null,
  packageNameEnSnapshot: null,
  skuSnapshot: "SKU-1",
  quantity: "1",
  unitPrice: "10.00",
  discountAmount: "0.00",
  taxRateSnapshot: null,
  taxAmount: "0.00",
  lineTotal: "10.00",
  createdAt: iso,
  updatedAt: iso,
  bundleSnapshot: { secret: true },
};

describe("G1 admin order response schemas", () => {
  it("strips order item internals", () => {
    const parsed = adminOrderItemSchema.parse(item);
    expect(parsed).not.toHaveProperty("bundleSnapshot");
    expect(parsed.skuSnapshot).toBe("SKU-1");
  });

  it("strips payment reviewer ids", () => {
    const parsed = adminOrderPaymentSchema.parse({
      id: "pay-12345",
      method: "ONLINE_TRANSFER",
      status: "PROOF_UPLOADED",
      amount: "100.00",
      proofImageUrl: null,
      proofUploadedAt: iso,
      confirmedAt: null,
      confirmedByEmployeeId: "emp-secret",
      rejectionReason: null,
      transactionReference: null,
      notes: null,
      createdAt: iso,
      updatedAt: iso,
    });
    expect(parsed).not.toHaveProperty("confirmedByEmployeeId");
    expect(parsed.status).toBe("PROOF_UPLOADED");
  });

  it("strips shipment tracking tokens, internal notes, client metadata and actor ids", () => {
    const parsed = adminShipmentSchema.parse({
      id: "ship-1234",
      shipmentNumber: "SHP-1",
      carrierId: "carrier-123",
      trackingNumber: "TRACK-1",
      trackingToken: "secret",
      internalNotes: "secret",
      clientIp: "127.0.0.1",
      status: "PREPARING",
      expectedCost: "50.00",
      actualCost: null,
      codAmount: null,
      codCollected: null,
      codSettledAt: null,
      codSettlementReference: null,
      shippedAt: null,
      deliveredAt: null,
      etaMinDays: null,
      etaMaxDays: null,
      notes: null,
      createdAt: iso,
      updatedAt: iso,
      statusHistory: [
        {
          id: "hist-123",
          fromStatus: null,
          toStatus: "PREPARING",
          changedByEmployeeId: "emp-secret",
          notes: null,
          createdAt: iso,
        },
      ],
    });
    expect(parsed).not.toHaveProperty("trackingToken");
    expect(parsed).not.toHaveProperty("internalNotes");
    expect(parsed).not.toHaveProperty("clientIp");
    expect(parsed.statusHistory[0]).not.toHaveProperty("changedByEmployeeId");
  });

  it("strips invoice issuer ids and address snapshots", () => {
    const parsed = adminInvoiceSchema.parse({
      id: "inv-12345",
      invoiceNumber: "INV-1",
      status: "ISSUED",
      issuedAt: iso,
      issuedByEmployeeId: "emp-secret",
      sellerName: "Store",
      sellerTaxNumber: null,
      customerName: "Customer",
      customerPhone: "01000000000",
      customerEmail: null,
      addressSnapshot: { street: "secret" },
      subtotal: "10.00",
      discountTotal: "0.00",
      shippingTotal: "0.00",
      taxTotal: "0.00",
      grandTotal: "10.00",
      taxRateSnapshot: null,
      notes: null,
      voidedAt: null,
      voidReason: null,
      pdfUrl: null,
      pdfGeneratedAt: null,
      createdAt: iso,
      updatedAt: iso,
      lines: [],
    });
    expect(parsed).not.toHaveProperty("issuedByEmployeeId");
    expect(parsed).not.toHaveProperty("addressSnapshot");
  });
});

describe("G1 admin order request schemas", () => {
  it("rejects manual SHIPPED and RECEIVED statuses", () => {
    expect(adminOrderStatusBodySchema.safeParse({ status: "SHIPPED" }).success).toBe(false);
    expect(adminOrderStatusBodySchema.safeParse({ status: "RECEIVED" }).success).toBe(false);
  });

  it("requires a cancel reason and rejects unknown fields", () => {
    expect(adminOrderStatusBodySchema.safeParse({ status: "CANCELED" }).success).toBe(false);
    expect(
      adminOrderStatusBodySchema.safeParse({
        status: "CANCELED",
        reason: "Customer request",
      }).success,
    ).toBe(true);
    expect(
      adminOrderStatusBodySchema.safeParse({ status: "CONFIRMED", extra: true }).success,
    ).toBe(false);
  });

  it("rejects a shipment when etaMinDays is after etaMaxDays", () => {
    const base = { orderId: "order-123", carrierId: "carrier-123", expectedCost: "50.00" };
    expect(
      adminShipmentCreateBodySchema.safeParse({ ...base, etaMinDays: 5, etaMaxDays: 2 }).success,
    ).toBe(false);
    expect(adminShipmentCreateBodySchema.safeParse(base).success).toBe(true);
  });
});
