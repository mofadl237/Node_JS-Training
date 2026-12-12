import { describe, expect, it } from "vitest";
import type { IOrderPayment, IShipmentView, TShipmentStatus } from "@/interface";
import { canCreateShipment, canSettleShipmentCod, nextShipmentStatuses } from "@/lib/shipmentActionRules";

describe("G4 shipment eligibility", () => {
  it("only creates for an order being prepared without an active shipment", () => {
    expect(canCreateShipment("OWNER", "PREPARING", [])).toBe(true);
    expect(canCreateShipment("ADMIN", "PREPARING", [{ status: "CANCELED" }])).toBe(true);
    expect(canCreateShipment("STAFF", "PREPARING", [])).toBe(false);
    expect(canCreateShipment("OWNER", "RECEIVED", [])).toBe(false);
    expect(canCreateShipment("ADMIN", "FAILED_DELIVERY", [{ status: "FAILED" }])).toBe(false);

    const active: TShipmentStatus[] = ["PENDING", "PREPARING", "PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"];
    for (const status of active) {
      expect(canCreateShipment("OWNER", "PREPARING", [{ status }]), status).toBe(false);
    }
  });

  it.each<[TShipmentStatus, TShipmentStatus[]]>([
    ["PENDING", ["PREPARING", "CANCELED"]],
    ["PREPARING", ["PENDING", "PICKED_UP", "CANCELED"]],
    ["PICKED_UP", ["IN_TRANSIT"]],
    ["IN_TRANSIT", ["OUT_FOR_DELIVERY"]],
    ["OUT_FOR_DELIVERY", ["DELIVERED", "FAILED"]],
    ["DELIVERED", []],
    ["FAILED", []],
    ["CANCELED", []],
  ])("exposes exactly the permitted transitions from %s", (status, next) => {
    expect(nextShipmentStatuses("ADMIN", status)).toEqual(next);
    expect(nextShipmentStatuses("STAFF", status)).toEqual([]);
  });
});

describe("G4 COD settlement eligibility", () => {
  const delivered: Pick<IShipmentView, "status" | "codAmount" | "codSettledAt"> = {
    status: "DELIVERED", codAmount: "0", codSettledAt: null,
  };
  const pending: Pick<IOrderPayment, "method" | "status"> = { method: "COD", status: "PENDING" };

  it("allows an un-settled delivered shipment with a COD amount, including zero", () => {
    expect(canSettleShipmentCod("OWNER", delivered, "PENDING", [pending])).toBe(true);
    expect(canSettleShipmentCod("ADMIN", delivered, "PROOF_UPLOADED", [pending])).toBe(true);
  });

  it("hides settlement before delivery, after settlement, without an amount, or for staff", () => {
    expect(canSettleShipmentCod("STAFF", delivered, "PENDING", [pending])).toBe(false);
    expect(canSettleShipmentCod("OWNER", { ...delivered, status: "OUT_FOR_DELIVERY" }, "PENDING", [pending])).toBe(false);
    expect(canSettleShipmentCod("OWNER", { ...delivered, codAmount: null }, "PENDING", [pending])).toBe(false);
    expect(canSettleShipmentCod("OWNER", { ...delivered, codSettledAt: "2026-12-12T10:00:00Z" }, "PENDING", [pending])).toBe(false);
  });

  it("requires a pending COD record and hides settlement for an already confirmed order", () => {
    expect(canSettleShipmentCod("OWNER", delivered, "PENDING", [])).toBe(false);
    expect(canSettleShipmentCod("OWNER", delivered, "PENDING", [{ ...pending, method: "ONLINE_TRANSFER" }])).toBe(false);
    expect(canSettleShipmentCod("OWNER", delivered, "PENDING", [{ ...pending, status: "CONFIRMED" }])).toBe(false);
    expect(canSettleShipmentCod("OWNER", delivered, "CONFIRMED", [pending])).toBe(false);
  });
});
