import { EOrderStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  ORDER_STATUS_TRANSITIONS,
  allowedNextOrderStatuses,
  canTransition,
  isFinalOrderStatus,
  isManualOrderStatusAllowed,
} from "../../src/utils/order-transitions.js";

describe("order status transition map", () => {
  it("matches the approved Day 13 lifecycle", () => {
    expect(ORDER_STATUS_TRANSITIONS).toEqual({
      [EOrderStatus.RECEIVED]: [
        EOrderStatus.CONFIRMED,
        EOrderStatus.CANCELED,
      ],
      [EOrderStatus.CONFIRMED]: [
        EOrderStatus.PREPARING,
        EOrderStatus.CANCELED,
      ],
      [EOrderStatus.PREPARING]: [
        EOrderStatus.SHIPPED,
        EOrderStatus.CANCELED,
      ],
      [EOrderStatus.SHIPPED]: [
        EOrderStatus.DELIVERED,
        EOrderStatus.FAILED_DELIVERY,
      ],
      [EOrderStatus.FAILED_DELIVERY]: [
        EOrderStatus.SHIPPED,
        EOrderStatus.DELIVERED,
        EOrderStatus.CANCELED,
      ],
      [EOrderStatus.DELIVERED]: [],
      [EOrderStatus.CANCELED]: [],
    });
  });

  it("accepts only legal transitions", () => {
    expect(canTransition(EOrderStatus.RECEIVED, EOrderStatus.CONFIRMED)).toBe(
      true,
    );
    expect(canTransition(EOrderStatus.PREPARING, EOrderStatus.SHIPPED)).toBe(
      true,
    );
    expect(canTransition(EOrderStatus.FAILED_DELIVERY, EOrderStatus.SHIPPED)).toBe(
      true,
    );

    expect(canTransition(EOrderStatus.RECEIVED, EOrderStatus.DELIVERED)).toBe(
      false,
    );
    expect(canTransition(EOrderStatus.CONFIRMED, EOrderStatus.SHIPPED)).toBe(
      false,
    );
    expect(canTransition(EOrderStatus.DELIVERED, EOrderStatus.CANCELED)).toBe(
      false,
    );
    expect(canTransition(EOrderStatus.CANCELED, EOrderStatus.CONFIRMED)).toBe(
      false,
    );
  });

  it("treats DELIVERED and CANCELED as final states", () => {
    expect(isFinalOrderStatus(EOrderStatus.DELIVERED)).toBe(true);
    expect(isFinalOrderStatus(EOrderStatus.CANCELED)).toBe(true);
    expect(isFinalOrderStatus(EOrderStatus.SHIPPED)).toBe(false);
    expect(isFinalOrderStatus(EOrderStatus.FAILED_DELIVERY)).toBe(false);
  });

  it("returns a defensive copy for allowed next statuses", () => {
    const allowed = allowedNextOrderStatuses(EOrderStatus.RECEIVED);
    allowed.push(EOrderStatus.DELIVERED);
    expect(allowedNextOrderStatuses(EOrderStatus.RECEIVED)).toEqual([
      EOrderStatus.CONFIRMED,
      EOrderStatus.CANCELED,
    ]);
  });
});

describe("manual order status actions", () => {
  it("reserves SHIPPED for the shipment PICKED_UP event", () => {
    expect(isManualOrderStatusAllowed(EOrderStatus.SHIPPED)).toBe(false);
  });

  it("allows the other operator transitions", () => {
    for (const status of [
      EOrderStatus.CONFIRMED,
      EOrderStatus.PREPARING,
      EOrderStatus.DELIVERED,
      EOrderStatus.FAILED_DELIVERY,
      EOrderStatus.CANCELED,
    ]) {
      expect(isManualOrderStatusAllowed(status)).toBe(true);
    }
  });
});
