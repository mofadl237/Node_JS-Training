export const invoiceOrderPath = (orderId: string): string =>
  `/dashboard/orders/${encodeURIComponent(orderId)}`;

export const invoicePrintPath = (orderId: string, invoiceId: string): string =>
  `${invoiceOrderPath(orderId)}/invoices/${encodeURIComponent(invoiceId)}/print`;
