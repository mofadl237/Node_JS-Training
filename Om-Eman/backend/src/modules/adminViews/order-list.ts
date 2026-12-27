import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { branchSources } from "./branch-source.js";
import {
  resolvePagination,
  toPaginatedResult,
} from "../../shared/pagination.js";
import { ACTIVE_SHIPMENT_STATUSES } from "../../utils/shipment-transitions.js";
import { adminOrderListItemSchema } from "./schemas/order-list.js";
import type { IListAdminOrdersQuery } from "./validation.js";

function buildWhere(query: IListAdminOrdersQuery): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};
  if (query.status) {
    where.status = query.status;
  }
  if (query.paymentStatus) {
    where.paymentStatus = query.paymentStatus;
  }

  const placedAt: Prisma.DateTimeFilter = {};
  if (query.createdFrom) {
    placedAt.gte = new Date(query.createdFrom);
  }
  if (query.createdTo) {
    placedAt.lte = new Date(query.createdTo);
  }
  if (placedAt.gte !== undefined || placedAt.lte !== undefined) {
    where.placedAt = placedAt;
  }

  if (query.q) {
    const contains = { contains: query.q, mode: "insensitive" as const };
    where.OR = [
      { orderNumber: contains },
      { customer: { firstName: contains } },
      { customer: { lastName: contains } },
      { customer: { phone: contains } },
    ];
  }

  return where;
}

export async function listAdminOrders(query: IListAdminOrdersQuery) {
  const where = buildWhere(query);
  const pagination = resolvePagination(query.page, query.limit);

  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        placedAt: true,
        grandTotal: true,
        customer: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
            isGuest: true,
          },
        },
        payments: {
          select: { method: true },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 1,
        },
        _count: { select: { items: true } },
        items: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            productNameArSnapshot: true, productNameEnSnapshot: true,
            packageNameArSnapshot: true, packageNameEnSnapshot: true, quantity: true,
          },
        },
        shipments: {
          where: { status: { in: ACTIVE_SHIPMENT_STATUSES } },
          select: { status: true },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 1,
        },
      },
      orderBy: [{ placedAt: "desc" }, { id: "desc" }],
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.order.count({ where }),
  ]);

  const sources = await branchSources(items.map((item) => item.id));
  const mapped = items.map((item) => ({
    id: item.id,
    branchMode: sources.get(item.id) ?? null,
    orderNumber: item.orderNumber,
    status: item.status,
    paymentStatus: item.paymentStatus,
    placedAt: item.placedAt.toISOString(),
    grandTotal: item.grandTotal.toString(),
    customer: item.customer,
    paymentMethod: item.payments[0]?.method ?? null,
    itemsCount: item._count.items,
    items: item.items.map((row) => ({ ...row, quantity: row.quantity.toString() })),
    activeShipmentStatus: item.shipments[0]?.status ?? null,
  }));

  return toPaginatedResult(
    adminOrderListItemSchema.array().parse(mapped),
    total,
    pagination.page,
    pagination.limit,
  );
}
