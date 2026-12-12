import { EEmployeeRole } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";
import { mapOrderView } from "./order-mapper.js";
import { orderViewSelect, paymentViewSelect } from "./order-select.js";
import { listAdminProducts } from "./product-list.js";
import { listAdminOrders } from "./order-list.js";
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

    return mapOrderView(order, payments);
  }

  async listOrders(query: IListAdminOrdersQuery) {
    return listAdminOrders(query);
  }

  async listProducts(query: IListAdminProductsQuery) {
    return listAdminProducts(query);
  }
}
