import { EShipmentStatus, EOrderStatus } from "@prisma/client";

// Approved shipment lifecycle (D13-G4-02). PENDING and PREPARING can move
// between each other; pickup and everything after follows a single forward
// path. O-1 is still open, so CANCELED is allowed only before PICKED_UP.
export const SHIPMENT_STATUS_TRANSITIONS: Record<
  EShipmentStatus,
  EShipmentStatus[]
> = {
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
};

export const ACTIVE_SHIPMENT_STATUSES: EShipmentStatus[] = [
  EShipmentStatus.PENDING,
  EShipmentStatus.PREPARING,
  EShipmentStatus.PICKED_UP,
  EShipmentStatus.IN_TRANSIT,
  EShipmentStatus.OUT_FOR_DELIVERY,
];

export const SHIPMENT_ORDER_TARGETS: Partial<
  Record<EShipmentStatus, EOrderStatus>
> = {
  [EShipmentStatus.PICKED_UP]: EOrderStatus.SHIPPED,
  [EShipmentStatus.DELIVERED]: EOrderStatus.DELIVERED,
  [EShipmentStatus.FAILED]: EOrderStatus.FAILED_DELIVERY,
};

export function allowedNextShipmentStatuses(
  from: EShipmentStatus,
): EShipmentStatus[] {
  return [...(SHIPMENT_STATUS_TRANSITIONS[from] ?? [])];
}

export function canTransitionShipment(
  from: EShipmentStatus,
  to: EShipmentStatus,
): boolean {
  return allowedNextShipmentStatuses(from).includes(to);
}

export function isFinalShipmentStatus(status: EShipmentStatus): boolean {
  return allowedNextShipmentStatuses(status).length === 0;
}
