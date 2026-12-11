import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { moduleMetadata } from "../../src/modules/module-metadata.js";
import { updateInvoiceSchema } from "../../src/modules/invoice/validation.js";
import { updateShipmentSchema } from "../../src/modules/shipment/validation.js";
import {
  changeShipmentStatusSchema,
  codSettlementSchema,
  createShipmentActionSchema,
} from "../../src/modules/shipmentActions/validation.js";
import {
  issueInvoiceSchema,
  voidInvoiceSchema,
} from "../../src/modules/invoiceActions/validation.js";

const root = process.cwd();
function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

const LOCKED_SHIPMENT_FIELDS = [
  "shipmentNumber",
  "orderId",
  "status",
  "codAmount",
  "codCollected",
  "codSettledAt",
  "codSettlementReference",
  "shippedAt",
  "deliveredAt",
] as const;

const LOCKED_INVOICE_FIELDS = [
  "invoiceNumber",
  "orderId",
  "status",
  "issuedAt",
  "issuedByEmployeeId",
  "sellerName",
  "sellerTaxNumber",
  "customerName",
  "customerPhone",
  "subtotal",
  "discountTotal",
  "shippingTotal",
  "taxTotal",
  "grandTotal",
  "taxRateSnapshot",
  "voidedAt",
  "voidReason",
] as const;

describe("G4 generated PATCH locks", () => {
  it("rejects every locked Shipment field and unknown fields", () => {
    for (const field of LOCKED_SHIPMENT_FIELDS) {
      expect(updateShipmentSchema.safeParse({ [field]: "x" }).success).toBe(
        false,
      );
    }
    expect(
      updateShipmentSchema.safeParse({ notes: "ok", status: "DELIVERED" })
        .success,
    ).toBe(false);
    expect(updateShipmentSchema.safeParse({ unexpected: true }).success).toBe(
      false,
    );
  });

  it("still accepts the editable Shipment fields", () => {
    expect(
      updateShipmentSchema.safeParse({
        carrierId: "carrier-1",
        trackingNumber: "TRK-1",
        expectedCost: "50.00",
        actualCost: "55.00",
        etaMinDays: 2,
        etaMaxDays: 4,
        notes: "call first",
      }).success,
    ).toBe(true);
  });

  it("rejects every locked Invoice field and accepts notes/pdf fields", () => {
    for (const field of LOCKED_INVOICE_FIELDS) {
      expect(updateInvoiceSchema.safeParse({ [field]: "x" }).success).toBe(
        false,
      );
    }
    expect(
      updateInvoiceSchema.safeParse({
        notes: "internal",
        pdfUrl: "https://example.test/invoice.pdf",
        pdfGeneratedAt: "2026-01-01T00:00:00.000Z",
      }).success,
    ).toBe(true);
    expect(updateInvoiceSchema.safeParse({ unexpected: true }).success).toBe(
      false,
    );
  });

  it("removes locked fields from generated metadata", () => {
    const shipment = moduleMetadata.find(
      (meta) => meta.modelName === "Shipment",
    );
    const invoice = moduleMetadata.find((meta) => meta.modelName === "Invoice");
    const shipmentNames =
      shipment?.updateFields.map((field) => field.name) ?? [];
    const invoiceNames = invoice?.updateFields.map((field) => field.name) ?? [];

    expect(shipmentNames).toContain("carrierId");
    expect(shipmentNames).toContain("expectedCost");
    for (const field of LOCKED_SHIPMENT_FIELDS) {
      expect(shipmentNames).not.toContain(field);
    }
    expect(invoiceNames).toContain("notes");
    for (const field of LOCKED_INVOICE_FIELDS) {
      expect(invoiceNames).not.toContain(field);
    }
  });
});

describe("G4 action schemas", () => {
  it("requires server-owned create fields to be absent and validates money/ETA", () => {
    const valid = {
      orderId: "order-1",
      carrierId: "carrier-1",
      expectedCost: "50",
      codAmount: "150",
      etaMinDays: 2,
      etaMaxDays: 3,
    };
    expect(createShipmentActionSchema.safeParse(valid).success).toBe(true);
    expect(
      createShipmentActionSchema.safeParse({ ...valid, shipmentNumber: "X" })
        .success,
    ).toBe(false);
    expect(
      createShipmentActionSchema.safeParse({ ...valid, status: "PENDING" })
        .success,
    ).toBe(false);
    expect(
      createShipmentActionSchema.safeParse({
        orderId: "order-1",
        carrierId: "carrier-1",
        expectedCost: "-1",
      }).success,
    ).toBe(false);
    expect(
      createShipmentActionSchema.safeParse({
        ...valid,
        etaMinDays: 5,
        etaMaxDays: 3,
      }).success,
    ).toBe(false);
  });

  it("strictly validates status and COD settlement bodies", () => {
    expect(
      changeShipmentStatusSchema.safeParse({ status: "PICKED_UP" }).success,
    ).toBe(true);
    expect(
      changeShipmentStatusSchema.safeParse({
        status: "PICKED_UP",
        orderStatus: "SHIPPED",
      }).success,
    ).toBe(false);
    expect(codSettlementSchema.safeParse({ reference: "REF-1" }).success).toBe(
      true,
    );
    expect(codSettlementSchema.safeParse({ reference: "   " }).success).toBe(
      false,
    );
    expect(
      codSettlementSchema.safeParse({ reference: "REF-1", amount: "1" })
        .success,
    ).toBe(false);
  });

  it("strictly validates issue and void bodies", () => {
    expect(issueInvoiceSchema.safeParse({ orderId: "order-1" }).success).toBe(
      true,
    );
    expect(
      issueInvoiceSchema.safeParse({ orderId: "order-1", status: "ISSUED" })
        .success,
    ).toBe(false);
    expect(voidInvoiceSchema.safeParse({ reason: "typo" }).success).toBe(true);
    expect(voidInvoiceSchema.safeParse({ reason: " " }).success).toBe(false);
    expect(
      voidInvoiceSchema.safeParse({ reason: "typo", status: "VOID" }).success,
    ).toBe(false);
  });
});

describe("G4 routing and wiring", () => {
  it("removes generated POST for Shipment/Invoice and DELETE for Invoice", () => {
    const shipmentRouter = read("src/modules/shipment/router.ts");
    const invoiceRouter = read("src/modules/invoice/router.ts");

    expect(shipmentRouter).not.toContain("router.post(");
    expect(shipmentRouter).toContain("router.patch(");
    expect(invoiceRouter).not.toContain("router.post(");
    expect(invoiceRouter).not.toContain("router.delete(");
  });

  it("mounts all G4 actions with authentication and OWNER/ADMIN only", () => {
    const shipmentRouter = read(
      "src/modules/shipmentActions/router.ts",
    );
    const invoiceRouter = read("src/modules/invoiceActions/router.ts");

    for (const route of ['"/"', '"/:id/status"', '"/:id/cod-settlement"']) {
      expect(shipmentRouter).toContain(route);
    }
    expect(invoiceRouter).toContain('"/"');
    expect(invoiceRouter).toContain('"/:id/void"');
    for (const router of [shipmentRouter, invoiceRouter]) {
      expect(router).toContain("authenticate");
      expect(router).toContain(
        "authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN)",
      );
      expect(router).not.toContain("EEmployeeRole.STAFF");
    }
  });

  it("mounts preserved action routers before generated CRUD routers", () => {
    const index = read("src/modules/index.ts");
    const shipmentActionIndex = index.indexOf("shipmentActionsRouter");
    const shipmentCrudIndex = index.indexOf("shipmentRouter");
    const invoiceActionIndex = index.indexOf("invoiceActionsRouter");
    const invoiceCrudIndex = index.indexOf("invoiceRouter");

    expect(shipmentActionIndex).toBeGreaterThan(-1);
    expect(shipmentCrudIndex).toBeGreaterThan(shipmentActionIndex);
    expect(invoiceActionIndex).toBeGreaterThan(-1);
    expect(invoiceCrudIndex).toBeGreaterThan(invoiceActionIndex);
  });

  it("keeps the generator locks and missing-route policy", () => {
    const generator = read("scripts/generate-modules.ts");

    expect(generator).toContain('"shipmentActions"');
    expect(generator).toContain('"invoiceActions"');
    expect(generator).toMatch(/noCreateModels = new Set\(\[[^\]]*"Shipment"/);
    expect(generator).toMatch(/noCreateModels = new Set\(\[[^\]]*"Invoice"/);
    expect(generator).toMatch(/noDeleteModels = new Set\(\[[^\]]*"Invoice"/);
    for (const field of LOCKED_SHIPMENT_FIELDS) {
      expect(generator).toContain(`"${field}"`);
    }
  });

  it("documents G4 action paths and operations in Swagger", () => {
    const swagger = read("src/config/swagger.ts");

    for (const routePath of [
      '"/shipments"',
      '"/shipments/{id}/status"',
      '"/shipments/{id}/cod-settlement"',
      '"/invoices"',
      '"/invoices/{id}/void"',
    ]) {
      expect(swagger).toContain(routePath);
    }
    for (const operationId of [
      "createShipment",
      "changeShipmentStatus",
      "settleCod",
      "issueInvoice",
      "voidInvoice",
    ]) {
      expect(swagger).toContain(`operationId: "${operationId}"`);
    }
  });

  it("takes the actor identity from the JWT, not the request body", () => {
    const shipmentController = read(
      "src/modules/shipmentActions/controller.ts",
    );
    const invoiceController = read(
      "src/modules/invoiceActions/controller.ts",
    );

    for (const controller of [shipmentController, invoiceController]) {
      expect(controller).toContain("req.employee!.id");
      expect(controller).toContain('req.get("user-agent")');
      expect(controller).toContain("req.ip");
      expect(controller).not.toContain("req.body.employeeId");
    }
  });
});
