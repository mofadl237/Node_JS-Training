import type { Prisma } from "@prisma/client";
import { allowedNextOrderStatuses } from "../../utils/order-transitions.js";
import {
  adminOrderViewDataSchema,
  type IAdminOrderViewData,
} from "./schemas/order-view.js";
import type { TOrderViewRow, TPaymentViewRow } from "./order-select.js";

function toIso(value: Date | null): string | null {
  return value === null ? null : value.toISOString();
}

function toDecimal(value: Prisma.Decimal | null): string | null {
  return value === null ? null : value.toString();
}

export function mapOrderView(
  order: TOrderViewRow,
  payments: TPaymentViewRow[],
): IAdminOrderViewData {
  const invoice = order.invoices[0] ?? null;
  const address = order.addressSnapshot;

  return adminOrderViewDataSchema.parse({
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      placedAt: order.placedAt.toISOString(),
      confirmedAt: toIso(order.confirmedAt),
      preparedAt: toIso(order.preparedAt),
      shippedAt: toIso(order.shippedAt),
      deliveredAt: toIso(order.deliveredAt),
      canceledAt: toIso(order.canceledAt),
      cancelReason: order.cancelReason,
      subtotal: order.subtotal.toString(),
      discountTotal: order.discountTotal.toString(),
      shippingTotal: order.shippingTotal.toString(),
      taxTotal: order.taxTotal.toString(),
      grandTotal: order.grandTotal.toString(),
      originalShippingTotal: order.originalShippingTotal.toString(),
      couponDiscount: order.couponDiscount.toString(),
      onlinePaymentProductDiscount:
        order.onlinePaymentProductDiscount.toString(),
      onlinePaymentShippingDiscount:
        order.onlinePaymentShippingDiscount.toString(),
      freeShippingDiscount: order.freeShippingDiscount.toString(),
      taxableSubtotal: order.taxableSubtotal.toString(),
      totalSavings: order.totalSavings.toString(),
      pricingConfigVersion: order.pricingConfigVersion,
      pricingSnapshotAt: toIso(order.pricingSnapshotAt),
      incentiveSnapshot: order.incentiveSnapshot,
      customerNotes: order.customerNotes,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    },
    customer: order.customer,
    items: order.items.map((item) => ({
      ...item,
      quantity: item.quantity.toString(),
      unitPrice: item.unitPrice.toString(),
      discountAmount: item.discountAmount.toString(),
      taxRateSnapshot: toDecimal(item.taxRateSnapshot),
      taxAmount: item.taxAmount.toString(),
      lineTotal: item.lineTotal.toString(),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
    address:
      address === null
        ? null
        : {
            ...address,
            latitude: toDecimal(address.latitude),
            longitude: toDecimal(address.longitude),
          },
    payments: payments.map((payment) => ({
      ...payment,
      amount: payment.amount.toString(),
      proofUploadedAt: toIso(payment.proofUploadedAt),
      confirmedAt: toIso(payment.confirmedAt),
      createdAt: payment.createdAt.toISOString(),
      updatedAt: payment.updatedAt.toISOString(),
    })),
    shipments: order.shipments.map((shipment) => ({
      ...shipment,
      expectedCost: toDecimal(shipment.expectedCost),
      actualCost: toDecimal(shipment.actualCost),
      codAmount: toDecimal(shipment.codAmount),
      codCollected: toDecimal(shipment.codCollected),
      codSettledAt: toIso(shipment.codSettledAt),
      shippedAt: toIso(shipment.shippedAt),
      deliveredAt: toIso(shipment.deliveredAt),
      createdAt: shipment.createdAt.toISOString(),
      updatedAt: shipment.updatedAt.toISOString(),
      statusHistory: shipment.statusHistory.map((history) => ({
        ...history,
        createdAt: history.createdAt.toISOString(),
      })),
    })),
    invoice:
      invoice === null
        ? null
        : {
            ...invoice,
            issuedAt: invoice.issuedAt.toISOString(),
            subtotal: invoice.subtotal.toString(),
            discountTotal: invoice.discountTotal.toString(),
            shippingTotal: invoice.shippingTotal.toString(),
            taxTotal: invoice.taxTotal.toString(),
            grandTotal: invoice.grandTotal.toString(),
            taxRateSnapshot: toDecimal(invoice.taxRateSnapshot),
            voidedAt: toIso(invoice.voidedAt),
            pdfGeneratedAt: toIso(invoice.pdfGeneratedAt),
            createdAt: invoice.createdAt.toISOString(),
            updatedAt: invoice.updatedAt.toISOString(),
            lines: invoice.lines.map((line) => ({
              ...line,
              quantity: line.quantity.toString(),
              unitPrice: line.unitPrice.toString(),
              discountAmount: line.discountAmount.toString(),
              taxRate: toDecimal(line.taxRate),
              taxAmount: line.taxAmount.toString(),
              lineTotal: line.lineTotal.toString(),
            })),
          },
    statusHistory: order.statusHistory.map((history) => ({
      ...history,
      createdAt: history.createdAt.toISOString(),
    })),
    allowedNextStatuses: allowedNextOrderStatuses(order.status),
  });
}
