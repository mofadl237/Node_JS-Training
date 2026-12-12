import { describe, expect, it } from "vitest";
import {
  activeShipmentStatusOf,
  buildOrderActionRules,
  isActiveShipmentStatus,
  isManualOrderStatus,
} from "@/lib/orderActionRules";
import type { TOrderStatus, TShipmentStatus } from "@/interface";

const allowed: TOrderStatus[] = [
  "RECEIVED",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "FAILED_DELIVERY",
  "CANCELED",
];

describe("Day 14 order action rules", () => {
  it("classifies manual and active statuses", () => {
    expect(isManualOrderStatus("CONFIRMED")).toBe(true);
    expect(isManualOrderStatus("SHIPPED")).toBe(false);
    expect(isManualOrderStatus("RECEIVED")).toBe(false);
    expect(isActiveShipmentStatus("OUT_FOR_DELIVERY")).toBe(true);
    expect(isActiveShipmentStatus("DELIVERED")).toBe(false);
  });

  it("hides all actions from STAFF", () => {
    expect(
      buildOrderActionRules({ role: "STAFF", allowedNextStatuses: allowed, hasShipments: false, activeShipmentStatus: null }),
    ).toEqual([]);
  });

  it("only exposes the server-allowed manual statuses", () => {
    const rules = buildOrderActionRules({
      role: "OWNER",
      allowedNextStatuses: allowed,
      hasShipments: false,
      activeShipmentStatus: null,
    });
    expect(rules.map((rule) => rule.status)).toEqual([
      "CONFIRMED",
      "PREPARING",
      "DELIVERED",
      "FAILED_DELIVERY",
      "CANCELED",
    ]);
    expect(rules.every((rule) => rule.isEnabled)).toBe(true);
  });

  it("disables cancellation and hides delivery actions while a shipment is active", () => {
    const rules = buildOrderActionRules({
      role: "ADMIN",
      allowedNextStatuses: allowed,
      hasShipments: true,
      activeShipmentStatus: "PICKED_UP",
    });
    expect(rules.find((rule) => rule.status === "DELIVERED")).toBeUndefined();
    expect(rules.find((rule) => rule.status === "FAILED_DELIVERY")).toBeUndefined();
    expect(rules.find((rule) => rule.status === "CANCELED")).toEqual({
      status: "CANCELED",
      isEnabled: false,
      disabledReason: "ACTIVE_SHIPMENT",
    });
  });

  it("keeps cancellation enabled with only terminal shipments, but hides manual delivery", () => {
    const shipmentStatuses: TShipmentStatus[] = ["FAILED", "CANCELED", "DELIVERED"];
    const shipments = shipmentStatuses.map((status) => ({ status }));
    expect(buildOrderActionRules({
      role: "ADMIN",
      allowedNextStatuses: ["SHIPPED", "FAILED_DELIVERY", "DELIVERED", "CANCELED"],
      hasShipments: true,
      activeShipmentStatus: activeShipmentStatusOf(shipments),
    })).toEqual([{ status: "CANCELED", isEnabled: true, disabledReason: null }]);
  });

  it("finds the active shipment status from the detail list", () => {
    const shipments: { status: TShipmentStatus }[] = [
      { status: "CANCELED" },
      { status: "IN_TRANSIT" },
      { status: "DELIVERED" },
    ];
    expect(activeShipmentStatusOf(shipments)).toBe("IN_TRANSIT");
    expect(activeShipmentStatusOf([{ status: "DELIVERED" }])).toBeNull();
  });
});
