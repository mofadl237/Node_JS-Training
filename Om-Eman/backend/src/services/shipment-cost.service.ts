import { prisma } from "../config/prisma.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";
import { type IShipmentActor, selectShipment } from "./shipment-action-shared.js";

export async function recordShipmentCost(id: string, actualCost: string, actor: IShipmentActor) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Shipment" WHERE id = ${id} FOR UPDATE`;
    const previous = await tx.shipment.findUnique({ where: { id }, select: selectShipment });
    if (!previous) throw new NotFoundError("Shipment not found", "SHIPMENT_NOT_FOUND");
    if (previous.status === "CANCELED") throw new ConflictError("Cancelled shipment", "SHIPMENT_STATUS_UNCHANGED");
    if (previous.actualCost?.equals(actualCost)) return previous;
    const shipment = await tx.shipment.update({ where: { id }, data: { actualCost }, select: selectShipment });
    await tx.auditLog.create({ data: {
      actorEmployeeId: actor.employeeId, action: "SHIPMENT_COST_RECORDED", module: "shipments",
      entityType: "Shipment", entityId: id, oldValues: { actualCost: previous.actualCost?.toString() ?? null },
      newValues: { actualCost }, ipAddress: actor.ipAddress ?? null, userAgent: actor.userAgent ?? null,
    } });
    return shipment;
  });
}
