import { EOrderStatus } from "@prisma/client";

// Approved order lifecycle (Q-D13-2). This is the single source of truth for
// which status changes are legal. The map is intentionally exhaustive so a new
// EOrderStatus value fails the type check until its transitions are defined.
export const ORDER_STATUS_TRANSITIONS: Record<EOrderStatus, EOrderStatus[]> = {
  [EOrderStatus.RECEIVED]: [EOrderStatus.CONFIRMED, EOrderStatus.CANCELED],
  [EOrderStatus.CONFIRMED]: [EOrderStatus.PREPARING, EOrderStatus.CANCELED],
  [EOrderStatus.PREPARING]: [EOrderStatus.SHIPPED, EOrderStatus.CANCELED],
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
};

export function allowedNextOrderStatuses(
  from: EOrderStatus,
): EOrderStatus[] {
  return [...(ORDER_STATUS_TRANSITIONS[from] ?? [])];
}

export function canTransition(
  from: EOrderStatus,
  to: EOrderStatus,
): boolean {
  return allowedNextOrderStatuses(from).includes(to);
}

export function isFinalOrderStatus(status: EOrderStatus): boolean {
  return allowedNextOrderStatuses(status).length === 0;
}

// Statuses an operator may request through POST /orders/:id/status. SHIPPED is
// deliberately excluded: it is produced only by the shipment PICKED_UP event
// (G4), never manually (Q-D13-13).
export const MANUAL_ORDER_STATUS_ACTIONS: EOrderStatus[] = [
  EOrderStatus.CONFIRMED,
  EOrderStatus.PREPARING,
  EOrderStatus.DELIVERED,
  EOrderStatus.FAILED_DELIVERY,
  EOrderStatus.CANCELED,
];

export function isManualOrderStatusAllowed(to: EOrderStatus): boolean {
  return MANUAL_ORDER_STATUS_ACTIONS.includes(to);
}
