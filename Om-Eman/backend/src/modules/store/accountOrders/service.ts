import { Prisma, type EOrderStatus } from "@prisma/client";
import { env } from "../../../config/env.js";
import { prisma } from "../../../config/prisma.js";

const FINAL_STATUSES: EOrderStatus[] = ["CANCELED", "DELIVERED"];
const PAGE_SIZE = 5;
const selectOrder = {
  orderNumber: true, status: true, placedAt: true, deliveredAt: true, paymentStatus: true,
  subtotal: true, shippingTotal: true, discountTotal: true, taxTotal: true, grandTotal: true,
  payments: { orderBy: { createdAt: "desc" }, take: 1, select: { method: true } },
  statusHistory: {
    select: { toStatus: true, createdAt: true }, orderBy: { createdAt: "asc" },
  },
  shipments: {
    orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1,
    select: {
      status: true, trackingNumber: true, etaMinDays: true, etaMaxDays: true,
      carrier: { select: { name: true } },
      statusHistory: {
        select: { toStatus: true, createdAt: true }, orderBy: { createdAt: "asc" },
      },
    },
  },
  items: {
    orderBy: { id: "asc" },
    select: {
      id: true, quantity: true, lineTotal: true,
      productNameArSnapshot: true, productNameEnSnapshot: true,
      packageNameArSnapshot: true, packageNameEnSnapshot: true,
    },
  },
} satisfies Prisma.OrderSelect;

type TAccountOrder = Prisma.OrderGetPayload<{ select: typeof selectOrder }>;

function publicOrder(order: TAccountOrder) {
  const shipment = order.shipments[0];
  return {
    orderNumber: order.orderNumber, status: order.status, paymentStatus: order.paymentStatus,
    paymentMethod: order.payments[0]?.method ?? null,
    placedAt: order.placedAt, deliveredAt: order.deliveredAt,
    subtotal: order.subtotal.toFixed(4), shippingTotal: order.shippingTotal.toFixed(4),
    taxTotal: order.taxTotal.toFixed(4), discountTotal: order.discountTotal.toFixed(4),
    grandTotal: order.grandTotal.toFixed(4), currency: env.DEFAULT_CURRENCY,
    history: order.statusHistory,
    shipment: shipment ? {
      status: shipment.status, carrier: shipment.carrier.name, trackingNumber: shipment.trackingNumber,
      etaMinDays: shipment.etaMinDays, etaMaxDays: shipment.etaMaxDays, history: shipment.statusHistory,
    } : null,
    items: order.items.map((item) => ({
      id: item.id, quantity: item.quantity.toString(), lineTotal: item.lineTotal.toFixed(4),
      nameAr: item.productNameArSnapshot, nameEn: item.productNameEnSnapshot,
      packageAr: item.packageNameArSnapshot, packageEn: item.packageNameEnSnapshot,
    })),
  };
}

export async function getAccountOrders(customerId: string, currentPage: number, historyPage: number) {
  const owner = { customerId, customer: { isGuest: false, status: "ACTIVE" } } as const;
  const active = { ...owner, status: { notIn: FINAL_STATUSES } };
  const past = { ...owner, status: { in: FINAL_STATUSES } };
  const read = (where: Prisma.OrderWhereInput, page: number) => prisma.order.findMany({
    where, select: selectOrder, orderBy: [{ placedAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE,
  });
  const [current, history, activeCount, pastCount] = await prisma.$transaction([
    read(active, currentPage), read(past, historyPage),
    prisma.order.count({ where: active }), prisma.order.count({ where: past }),
  ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });

  return {
    current: { orders: current.map(publicOrder), total: activeCount, pages: Math.ceil(activeCount / PAGE_SIZE) },
    history: { orders: history.map(publicOrder), total: pastCount, pages: Math.ceil(pastCount / PAGE_SIZE) },
  };
}
