import { EShipmentStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  ACTIVE_SHIPMENT_STATUSES,
  SHIPMENT_ORDER_TARGETS,
  SHIPMENT_STATUS_TRANSITIONS,
  allowedNextShipmentStatuses,
  canTransitionShipment,
  isFinalShipmentStatus,
} from "../../src/utils/shipment-transitions.js";

describe("shipment status transition map", () => {
  it("matches the approved G4 lifecycle", () => {
    expect(SHIPMENT_STATUS_TRANSITIONS).toEqual({
      [EShipmentStatus.PENDING]: [
        EShipmentStatus.PREPARING,
        EShipmentStatus.CANCELED,
      ],
      [EShipmentStatus.PREPARING]: [
        EShipmentStatus.PENDING,
        EShipmentStatus.PICKED_UP,
        EShipmentStatus.CANCELED,
      ],
      [EShipmentStatus.PICKED_UP]: [EShipmentStatus.IN_TRANSIT],
      [EShipmentStatus.IN_TRANSIT]: [EShipmentStatus.OUT_FOR_DELIVERY],
      [EShipmentStatus.OUT_FOR_DELIVERY]: [
        EShipmentStatus.DELIVERED,
        EShipmentStatus.FAILED,
      ],
      [EShipmentStatus.DELIVERED]: [],
      [EShipmentStatus.FAILED]: [],
      [EShipmentStatus.CANCELED]: [],
    });
  });

  it("accepts only legal transitions and keeps O-1 closed after pickup", () => {
    expect(
      canTransitionShipment(
        EShipmentStatus.PENDING,
        EShipmentStatus.PREPARING,
      ),
    ).toBe(true);
    expect(
      canTransitionShipment(
        EShipmentStatus.PREPARING,
        EShipmentStatus.PICKED_UP,
      ),
    ).toBe(true);

    expect(
      canTransitionShipment(
        EShipmentStatus.PICKED_UP,
        EShipmentStatus.CANCELED,
      ),
    ).toBe(false);
    expect(
      canTransitionShipment(
        EShipmentStatus.PENDING,
        EShipmentStatus.DELIVERED,
      ),
    ).toBe(false);
    expect(
      canTransitionShipment(
        EShipmentStatus.DELIVERED,
        EShipmentStatus.FAILED,
      ),
    ).toBe(false);
  });

  it("treats DELIVERED, FAILED and CANCELED as final", () => {
    expect(isFinalShipmentStatus(EShipmentStatus.DELIVERED)).toBe(true);
    expect(isFinalShipmentStatus(EShipmentStatus.FAILED)).toBe(true);
    expect(isFinalShipmentStatus(EShipmentStatus.CANCELED)).toBe(true);
    expect(isFinalShipmentStatus(EShipmentStatus.PICKED_UP)).toBe(false);
  });

  it("defines active statuses and order targets", () => {
    expect(ACTIVE_SHIPMENT_STATUSES).toEqual([
      EShipmentStatus.PENDING,
      EShipmentStatus.PREPARING,
      EShipmentStatus.PICKED_UP,
      EShipmentStatus.IN_TRANSIT,
      EShipmentStatus.OUT_FOR_DELIVERY,
    ]);
    expect(SHIPMENT_ORDER_TARGETS).toEqual({
      [EShipmentStatus.PICKED_UP]: "SHIPPED",
      [EShipmentStatus.DELIVERED]: "DELIVERED",
      [EShipmentStatus.FAILED]: "FAILED_DELIVERY",
    });
  });

  it("returns a defensive copy of allowed next statuses", () => {
    const allowed = allowedNextShipmentStatuses(EShipmentStatus.PENDING);
    allowed.push(EShipmentStatus.DELIVERED);
    expect(allowedNextShipmentStatuses(EShipmentStatus.PENDING)).toEqual([
      EShipmentStatus.PREPARING,
      EShipmentStatus.CANCELED,
    ]);
  });
});
