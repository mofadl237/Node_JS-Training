import type { IOrderListLabels } from "./orderListLabels";
import type { IOrdersToolbarLabels } from "./ordersToolbarLabels";

type TTranslate = (key: string) => string;

export const buildOrderListLabels = (
  tOrders: TTranslate,
  tRoot: TTranslate,
): IOrderListLabels => ({
  columns: {
    orderNumber: tOrders("columns.orderNumber"),
    customer: tOrders("columns.customer"),
    placedAt: tOrders("columns.placedAt"),
    status: tOrders("columns.status"),
    payment: tOrders("columns.payment"),
    items: tOrders("columns.items"),
    total: tOrders("columns.total"),
    shipment: tOrders("columns.shipment"),
    actions: tOrders("columns.actions"),
  },
  status: {
    RECEIVED: tRoot("track.status.RECEIVED"),
    CONFIRMED: tRoot("track.status.CONFIRMED"),
    PREPARING: tRoot("track.status.PREPARING"),
    SHIPPED: tRoot("track.status.SHIPPED"),
    DELIVERED: tRoot("track.status.DELIVERED"),
    CANCELED: tRoot("track.status.CANCELED"),
    FAILED_DELIVERY: tRoot("track.status.FAILED_DELIVERY"),
  },
  paymentStatus: {
    PENDING: tRoot("track.paymentStatus.PENDING"),
    PROOF_UPLOADED: tRoot("track.paymentStatus.PROOF_UPLOADED"),
    CONFIRMED: tRoot("track.paymentStatus.CONFIRMED"),
    REJECTED: tRoot("track.paymentStatus.REJECTED"),
    CANCELED: tRoot("track.paymentStatus.CANCELED"),
  },
  paymentMethod: {
    ONLINE_TRANSFER: tOrders("paymentMethod.ONLINE_TRANSFER"),
    COD: tOrders("paymentMethod.COD"),
  },
  shipmentStatus: {
    PENDING: tOrders("shipmentStatus.PENDING"),
    PREPARING: tOrders("shipmentStatus.PREPARING"),
    PICKED_UP: tOrders("shipmentStatus.PICKED_UP"),
    IN_TRANSIT: tOrders("shipmentStatus.IN_TRANSIT"),
    OUT_FOR_DELIVERY: tOrders("shipmentStatus.OUT_FOR_DELIVERY"),
    DELIVERED: tOrders("shipmentStatus.DELIVERED"),
    FAILED: tOrders("shipmentStatus.FAILED"),
    CANCELED: tOrders("shipmentStatus.CANCELED"),
  },
  guest: tOrders("customer.guest"),
  noName: tOrders("customer.noName"),
  noPayment: tOrders("noPayment"),
  noShipment: tOrders("noShipment"),
  view: tOrders("view"),
  currency: tRoot("common.currencyEgp"),
});

export const buildOrdersToolbarLabels = (
  tOrders: TTranslate,
  tRoot: TTranslate,
): IOrdersToolbarLabels => ({
  searchLabel: tOrders("toolbar.searchLabel"),
  searchPlaceholder: tOrders("toolbar.searchPlaceholder"),
  search: tOrders("toolbar.search"),
  paymentLabel: tOrders("toolbar.paymentLabel"),
  allPayments: tOrders("toolbar.allPayments"),
  fromLabel: tOrders("toolbar.fromLabel"),
  toLabel: tOrders("toolbar.toLabel"),
  reset: tOrders("toolbar.reset"),
  allStatuses: tOrders("toolbar.allStatuses"),
  status: {
    RECEIVED: tRoot("track.status.RECEIVED"),
    CONFIRMED: tRoot("track.status.CONFIRMED"),
    PREPARING: tRoot("track.status.PREPARING"),
    SHIPPED: tRoot("track.status.SHIPPED"),
    DELIVERED: tRoot("track.status.DELIVERED"),
    CANCELED: tRoot("track.status.CANCELED"),
    FAILED_DELIVERY: tRoot("track.status.FAILED_DELIVERY"),
  },
  paymentStatus: {
    PENDING: tRoot("track.paymentStatus.PENDING"),
    PROOF_UPLOADED: tRoot("track.paymentStatus.PROOF_UPLOADED"),
    CONFIRMED: tRoot("track.paymentStatus.CONFIRMED"),
    REJECTED: tRoot("track.paymentStatus.REJECTED"),
    CANCELED: tRoot("track.paymentStatus.CANCELED"),
  },
});
