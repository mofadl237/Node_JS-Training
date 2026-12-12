import { describe, expect, it } from "vitest";
import { initialShipmentForm, shipmentCreateBodyFromForm } from "@/lib/shipmentCreateFormValues";
import { adminCodSettlementBodySchema, adminShipmentCreateBodySchema, adminShipmentStatusBodySchema } from "@/validation/adminShipmentActions";
import { adminShipmentCreateFormSchema } from "@/validation/adminShipmentCreateForm";

const orderId = "order-0001";
const ready = { ...initialShipmentForm(null), carrierId: "carrier-0001", expectedCost: "0" };

describe("G4 shipment form to request", () => {
  it("normalizes Arabic/Persian digits and preserves monetary amounts as exact strings", () => {
    const values = adminShipmentCreateFormSchema.parse({
      ...ready, expectedCost: " ١٢٫٣٤٠٠ ", codAmount: "۱۰۰٫۰۰۰۰", etaMinDays: "٢", etaMaxDays: "۵",
      notes: "  Leave at reception  ", trackingNumber: "  AB-123  ",
    });
    const body = shipmentCreateBodyFromForm(orderId, true, values);
    expect(adminShipmentCreateBodySchema.parse(body)).toEqual({
      orderId, carrierId: ready.carrierId, expectedCost: "12.3400", codAmount: "100.0000",
      etaMinDays: 2, etaMaxDays: 5, notes: "Leave at reception", trackingNumber: "AB-123",
    });
  });

  it("prefills COD verbatim and never sends it for an online order", () => {
    const codDefault = "99999999999999.9999";
    const prefilled = initialShipmentForm(codDefault);
    expect(prefilled.codAmount).toBe(codDefault);
    const values = adminShipmentCreateFormSchema.parse({ ...prefilled, carrierId: ready.carrierId, expectedCost: "0" });
    expect(shipmentCreateBodyFromForm(orderId, true, values).codAmount).toBe(codDefault);
    expect(shipmentCreateBodyFromForm(orderId, false, values)).not.toHaveProperty("codAmount");
  });

  it("keeps optional blanks out of the JSON instead of coercing blank ETA to zero", () => {
    const values = adminShipmentCreateFormSchema.parse(ready);
    expect(JSON.parse(JSON.stringify(shipmentCreateBodyFromForm(orderId, true, values))))
      .toEqual({ orderId, carrierId: ready.carrierId, expectedCost: "0" });
    const withZero = adminShipmentCreateFormSchema.parse({ ...ready, etaMinDays: "٠", etaMaxDays: "0" });
    expect(withZero).toMatchObject({ etaMinDays: 0, etaMaxDays: 0 });
  });

  it.each(["", "-1", "10,50", "1e3", "10.12345", "100000000000000"])("rejects invalid shipment money %j", (expectedCost) => {
    expect(adminShipmentCreateFormSchema.safeParse({ ...ready, expectedCost }).success).toBe(false);
  });

  it("requires a carrier and checks integer ETA bounds, range and optional text limits", () => {
    for (const fields of [
      { carrierId: "  " }, { etaMaxDays: "2147483648" }, { etaMinDays: "1.5" }, { etaMinDays: "5", etaMaxDays: "4" },
      { trackingNumber: "x".repeat(201) }, { notes: "x".repeat(2001) }, { codAmount: "-10" },
    ]) {
      expect(adminShipmentCreateFormSchema.safeParse({ ...ready, ...fields }).success).toBe(false);
    }
  });
});

describe("G4 shipment action payloads", () => {
  it("accepts only a trimmed settlement reference, with no amount override", () => {
    expect(adminCodSettlementBodySchema.parse({ reference: "  COD-101  " })).toEqual({ reference: "COD-101" });
    for (const body of [{ reference: " \n " }, { reference: "x".repeat(201) }, { reference: "COD-101", codCollected: "5" }]) {
      expect(adminCodSettlementBodySchema.safeParse(body).success).toBe(false);
    }
  });

  it("uses the action status DTO and rejects raw order writes attached to a shipment change", () => {
    expect(adminShipmentStatusBodySchema.parse({ status: "PICKED_UP" })).toEqual({ status: "PICKED_UP" });
    expect(adminShipmentStatusBodySchema.safeParse({ status: "SHIPPED" }).success).toBe(false);
    expect(adminShipmentStatusBodySchema.safeParse({ status: "PICKED_UP", orderStatus: "SHIPPED" }).success).toBe(false);
  });
});
