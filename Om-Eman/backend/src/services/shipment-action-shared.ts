import { Prisma } from "@prisma/client";

export interface IShipmentActor {
  employeeId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface ICreateShipmentActionInput {
  orderId: string;
  carrierId: string;
  trackingNumber?: string | null | undefined;
  expectedCost: string | number | Prisma.Decimal;
  issueInvoice?: boolean | undefined;
  codAmount?: string | number | Prisma.Decimal | null | undefined;
  etaMinDays?: number | null | undefined;
  etaMaxDays?: number | null | undefined;
  notes?: string | null | undefined;
}

export const selectShipment = {
  id: true,
  shipmentNumber: true,
  orderId: true,
  carrierId: true,
  trackingNumber: true,
  status: true,
  expectedCost: true,
  actualCost: true,
  codAmount: true,
  codCollected: true,
  codSettledAt: true,
  codSettlementReference: true,
  shippedAt: true,
  deliveredAt: true,
  etaMinDays: true,
  etaMaxDays: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type IShipmentRecord = Prisma.ShipmentGetPayload<{
  select: typeof selectShipment;
}>;

export function toDecimal(
  value: string | number | Prisma.Decimal,
): Prisma.Decimal {
  return value instanceof Prisma.Decimal ? value : new Prisma.Decimal(value);
}
