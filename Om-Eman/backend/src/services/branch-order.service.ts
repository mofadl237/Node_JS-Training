import { prisma } from "../config/prisma.js";
import type { IBranchCreate } from "../modules/orderActions/branch-validation.js";
import { ConflictError } from "../shared/errors.js";
import { normalizePhone } from "../utils/phone.js";
import { generateOpaqueToken } from "../utils/secure-token.js";
import { priceBranchOrder } from "./branch-order-pricing.js";
import { buildOrderAddressSnapshot } from "./checkout-totals.service.js";
import { confirmCodPaymentInTransaction } from "./cod-payment.service.js";
import { allocateDocumentNumber } from "./document-number.service.js";
import { reserveInvoiceContact } from "./invoice-contact.js";

export async function createBranchOrder(input: IBranchCreate, employeeId: string) {
  const { draft, requestId } = input;
  const pickup = draft.delivery.kind === "pickup";
  const phone = normalizePhone(draft.phone);
  const auditId = `branch-${employeeId}-${requestId}`;

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${auditId}, 0))`;
    const previous = await tx.auditLog.findUnique({ where: { id: auditId }, select: { entityId: true } });
    if (previous?.entityId) {
      return tx.order.findUniqueOrThrow({ where: { id: previous.entityId }, select: { id: true, orderNumber: true } });
    }
    const { quote, preparedItems } = await priceBranchOrder(tx, draft);
    if (quote.total !== input.total || quote.lines.length !== input.prices.length ||
        quote.lines.some((line, index) => line.price !== input.prices[index])) {
      throw new ConflictError("Prices have changed", "QUOTE_STALE");
    }
    const customer = await tx.customer.upsert({
      where: { phone }, update: {},
      create: { phone, firstName: draft.name, email: draft.email ?? null, isGuest: true },
      select: { id: true, firstOrderAt: true, status: true },
    });
    if (customer.status !== "ACTIVE") throw new ConflictError("Customer unavailable", "CUSTOMER_UNAVAILABLE");
    const orderNumber = await allocateDocumentNumber(tx, { documentType: "ORDER", prefix: "ORD" });
    const now = new Date();
    const status = pickup ? "DELIVERED" : "CONFIRMED";
    if (draft.fromBranchStock) {
      await tx.$executeRaw`SELECT set_config('om_eman.stock_source','branch',true)`;
    }
    const order = await tx.order.create({
      data: {
        orderNumber, customerId: customer.id, trackingToken: generateOpaqueToken(), status,
        placedAt: now, confirmedAt: now, deliveredAt: pickup ? now : null,
        subtotal: quote.subtotal, taxableSubtotal: quote.subtotal, shippingTotal: quote.shipping,
        originalShippingTotal: quote.shipping, grandTotal: quote.total, pricingSnapshotAt: now,
        statusHistory: { create: { toStatus: status, changedByEmployeeId: employeeId } },
        items: { create: preparedItems.map((item) => ({
          productId: item.productId, productPackageId: item.productPackageId, skuSnapshot: item.skuSnapshot,
          productNameArSnapshot: item.productNameArSnapshot, productNameEnSnapshot: item.productNameEnSnapshot,
          packageNameArSnapshot: item.packageNameArSnapshot, packageNameEnSnapshot: item.packageNameEnSnapshot,
          quantity: item.quantity, unitPrice: item.unitPrice, unitCostSnapshot: item.unitCostSnapshot,
          listPriceSnapshot: item.listPriceSnapshot, lineTotal: item.lineTotal, netSalesSnapshot: item.lineTotal,
          ...(item.bundleSnapshot !== null && { bundleSnapshot: item.bundleSnapshot }),
        })) },
        ...(draft.delivery.kind === "shipping" && { addressSnapshot: {
          create: buildOrderAddressSnapshot(draft.delivery.address, phone, draft.name),
        } }),
        payments: { create: { method: "COD", status: "PENDING", amount: quote.total } },
      },
      select: { id: true, orderNumber: true },
    });
    await reserveInvoiceContact(tx, order.id, customer.id, draft.name, draft.email);
    if (pickup) {
      await confirmCodPaymentInTransaction(tx, order.id, { employeeId });
      await tx.customer.update({ where: { id: customer.id }, data: {
        completedOrdersCount: { increment: 1 }, totalSpent: { increment: quote.total },
        firstOrderAt: customer.firstOrderAt ?? now, lastOrderAt: now,
      } });
    }
    await tx.auditLog.create({ data: {
      id: auditId, actorEmployeeId: employeeId, entityType: "Order", entityId: order.id, module: "orders",
      action: pickup ? "BRANCH_PICKUP_COLLECTED" : "BRANCH_SHIPPING_CREATED",
      newValues: { orderNumber, status, total: quote.total, shipping: quote.shipping, fromBranchStock: Boolean(draft.fromBranchStock) },
    } });
    return order;
  }).catch((error: unknown) => {
    if (error instanceof Error && error.message.includes("BRANCH_STOCK_INSUFFICIENT")) {
      throw new ConflictError("Insufficient branch stock", "STOCK_INSUFFICIENT");
    }
    throw error;
  });
}
