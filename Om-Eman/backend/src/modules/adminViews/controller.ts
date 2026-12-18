import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import { AdminViewsService } from "./service.js";
import { getAdminPaymentSummary } from "./payment-summary.js";
import type { IPaymentPeriod } from "./schemas/payment-summary.js";
import type { IListAdminProductsQuery } from "./validation.js";
import type { IListAdminOrdersQuery } from "./validation.js";

function orderIdFrom(req: IAuthRequest): string {
  const rawId = req.params["id"];
  return Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
}

export class AdminViewsController {
  private readonly service: AdminViewsService;

  constructor() {
    this.service = new AdminViewsService();
  }

  getOrder = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const data = await this.service.getOrder(
        orderIdFrom(req),
        req.employee!.role,
      );
      return ApiResponse.ok(
        res,
        "Admin order details fetched successfully",
        data,
      );
    } catch (error) {
      next(error);
    }
  };

  listOrders = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.listOrders(
        req.query as unknown as IListAdminOrdersQuery,
      );
      return ApiResponse.paginated(
        res,
        "Admin orders fetched successfully",
        result.items,
        result.meta,
      );
    } catch (error) {
      next(error);
    }
  };

  listProducts = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.listProducts(
        req.query as unknown as IListAdminProductsQuery,
      );
      return ApiResponse.paginated(
        res,
        "Admin products fetched successfully",
        result.items,
        result.meta,
      );
    } catch (error) {
      next(error);
    }
  };

  getPaymentSummary = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      return ApiResponse.ok(res, "Collected payment totals fetched successfully", await getAdminPaymentSummary(req.query as unknown as IPaymentPeriod));
    } catch (error) {
      next(error);
    }
  };
}
