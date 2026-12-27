import { prisma } from "../../config/prisma.js";

export async function branchSources(ids: string[]) {
  const entries = await prisma.auditLog.findMany({
    where: {
      entityType: "Order", entityId: { in: ids }, result: "SUCCESS",
      action: { in: ["BRANCH_PICKUP_COLLECTED", "BRANCH_SHIPPING_CREATED"] },
    },
    select: { entityId: true, action: true },
  });
  const sources = new Map<string, "pickup" | "delivery">();
  for (const entry of entries) {
    if (entry.entityId) sources.set(entry.entityId, entry.action === "BRANCH_PICKUP_COLLECTED" ? "pickup" : "delivery");
  }
  return sources;
}
