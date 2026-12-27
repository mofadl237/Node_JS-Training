import { EEmployeeRole } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";
import { mapOrderView } from "./order-mapper.js";
import { orderViewSelect, paymentViewSelect } from "./order-select.js";
import { listAdminProducts } from "./product-list.js";
import { listAdminOrders } from "./order-list.js";
import { branchSources } from "./branch-source.js";
import { giftQr, giftUrl } from "../../services/order-gift.js";
import type {
  IAdminOrderViewData,
  IListAdminOrdersQuery,
  IListAdminProductsQuery,
} from "./validation.js";

export class AdminViewsService {
  async getOrder(
    id: string,
    role: EEmployeeRole,
  ): Promise<IAdminOrderViewData> {
    const order = await prisma.order.findUnique({
      where: { id },
      select: orderViewSelect,
    });

    if (!order) {
      throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
    }

    const canReadPayments =
      role === EEmployeeRole.OWNER || role === EEmployeeRole.ADMIN;
    const payments = canReadPayments
      ? await prisma.payment.findMany({
          where: { orderId: id },
          select: paymentViewSelect,
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        })
      : [];

    const view = mapOrderView(order, payments);
    if (order.status !== "CANCELED") {
      const qr = await giftQr(order.giftCode);
      view.gift = { url: giftUrl(order.giftCode), qr: `data:image/png;base64,${qr.toString("base64")}` };
    }
    if (!canReadPayments) {
      view.invoice = null;
      view.customer.email = null;
      view.allowedNextStatuses = view.allowedNextStatuses.filter((status) => status === "CONFIRMED" || status === "PREPARING");
    }
    view.order.branchMode = (await branchSources([id])).get(id) ?? null;
    return view;
  }

  async listOrders(query: IListAdminOrdersQuery) {
    return listAdminOrders(query);
  }

  async listProducts(query: IListAdminProductsQuery) {
    return listAdminProducts(query);
  }
}
