import { z } from "zod";
import { prisma } from "../../../config/prisma.js";
import { ACCOUNT_CHECKOUT } from "../../../services/customer-order-email.js";

const locationFields = {
  governorate: true, city: true, district: true, street: true, building: true, floor: true, landmark: true,
} as const;
const area = z.object({ centerId: z.string().optional(), villageId: z.string().optional() });

export async function checkoutAddresses(customerId: string) {
  const [saved, orders] = await Promise.all([
    prisma.customerAddress.findMany({ where: { customerId, isActive: true },
      select: { ...locationFields, label: true, isDefault: true },
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }], take: 20 }),
    prisma.auditLog.findMany({ where: { actorCustomerId: customerId, module: "orders", entityType: "Order",
      action: ACCOUNT_CHECKOUT, result: "SUCCESS" }, orderBy: { createdAt: "desc" }, take: 60,
      select: { entityId: true, newValues: true } }),
  ]);
  const ids = new Map(orders.flatMap(row => row.entityId ? [[row.entityId, area.safeParse(row.newValues).data] as const] : []));
  const recent = ids.size ? await prisma.orderAddressSnapshot.findMany({
    where: { orderId: { in: [...ids.keys()] }, order: { customerId } }, orderBy: { createdAt: "desc" },
    select: { ...locationFields, orderId: true, phone: true, recipientName: true },
  }) : [];
  const book = saved.map(({ label, isDefault, ...address }) => ({ label, address, isDefault }));
  const previous = recent.map(({ orderId, phone, recipientName, ...address }) => ({
    phone, recipientName, label: null, address: { ...address, ...ids.get(orderId) },
  }));
  const seen = new Set<string>();
  return [...book.filter(row => row.isDefault), ...previous, ...book.filter(row => !row.isDefault)]
    .filter(({ address }) => {
      const key = JSON.stringify(Object.keys(locationFields).map(field => address[field as keyof typeof locationFields] ?? ""));
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
