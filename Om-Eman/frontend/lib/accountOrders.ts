import type { TAccountOrder } from "@/validation/accountOrders";

type TShipment = NonNullable<TAccountOrder["shipment"]>;
type TOrderStage = TAccountOrder["status"] | `SHIPMENT_${TShipment["status"]}`;

export const currentOrderStage = ({ status, shipment }: TAccountOrder): TOrderStage => {
  if (status === "PREPARING" && shipment) {
    if (shipment.status === "PENDING") return "SHIPMENT_PENDING";
    if (shipment.status === "PREPARING") return "SHIPMENT_PREPARING";
    if (shipment.status === "CANCELED") return "SHIPMENT_CANCELED";
  }
  if (status === "SHIPPED" && shipment) {
    if (shipment.status === "IN_TRANSIT") return "SHIPMENT_IN_TRANSIT";
    if (shipment.status === "OUT_FOR_DELIVERY") return "SHIPMENT_OUT_FOR_DELIVERY";
  }
  return status;
};

interface IOrderEvent {
  stage: TOrderStage;
  at: string;
}

export const accountOrderEvents = (order: TAccountOrder): IOrderEvent[] => {
  const events: IOrderEvent[] = [{ stage: "RECEIVED", at: order.placedAt }];
  for (const change of order.history) {
    if (change.toStatus !== "RECEIVED") events.push({ stage: change.toStatus, at: change.createdAt });
  }
  for (const change of order.shipment?.history ?? []) {
    if (["PICKED_UP", "DELIVERED", "FAILED"].includes(change.toStatus)) continue;
    events.push({ stage: `SHIPMENT_${change.toStatus}`, at: change.createdAt });
  }
  if (order.deliveredAt && !events.some(({ stage }) => stage === "DELIVERED")) {
    events.push({ stage: "DELIVERED", at: order.deliveredAt });
  }
  return events.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
};
