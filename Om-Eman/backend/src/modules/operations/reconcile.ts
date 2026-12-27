import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { ConflictError } from "../../shared/errors.js";

const id = z.string().trim().min(1).max(100);
const amount = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/);
export const reconcileSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("item"), orderId: id, itemId: id, amount }),
  z.strictObject({ kind: z.literal("shipping"), orderId: id, previous: amount.nullable(), amount }),
]);

export async function reconcile(input: z.infer<typeof reconcileSchema>, employeeId: string) {
  return prisma.$transaction(async (tx) => {
    const { orderId, amount } = input;
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id=${orderId} FOR UPDATE`;
    const order = await tx.order.findFirst({ where: {
      id: orderId, status: { notIn: ["CANCELED", "FAILED_DELIVERY"] }, paymentStatus: "CONFIRMED",
    }, select: { id: true } });
    if (!order) throw new ConflictError("Order not eligible", "RECONCILE_STALE");
    const result = input.kind === "item" ? await tx.orderItem.updateMany({
      where: { id: input.itemId, orderId, unitCostSnapshot: null }, data: { unitCostSnapshot: amount },
    }) : await tx.order.updateMany({
      where: { id: orderId, carrierCostEstimate: input.previous,
        payments: { some: { method: "ONLINE_TRANSFER", status: "CONFIRMED" } },
        shipments: { none: { status: { not: "CANCELED" } } } },
      data: { carrierCostEstimate: amount },
    });
    if (result.count !== 1) throw new ConflictError("Cost changed", "RECONCILE_STALE");
    await tx.auditLog.create({ data: {
      module: "operations", actorEmployeeId: employeeId,
      action: input.kind === "item" ? "HISTORIC_ITEM_COST_FILLED" : "ORDER_FREIGHT_ESTIMATED",
      entityType: input.kind === "item" ? "OrderItem" : "Order", entityId: input.kind === "item" ? input.itemId : orderId,
      oldValues: { amount: input.kind === "shipping" ? input.previous : null }, newValues: { orderId, amount },
    } });
    return { id: orderId };
  });
}
