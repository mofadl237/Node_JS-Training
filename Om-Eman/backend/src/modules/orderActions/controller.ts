import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ConflictError } from "../../shared/errors.js";
import { ApiResponse } from "../../shared/response.js";
import { changeOrderStatus } from "../../services/order-status.service.js";
import { isManualOrderStatusAllowed } from "../../utils/order-transitions.js";
import type { IChangeOrderStatusBody } from "./validation.js";

export class OrderActionsController {
  changeStatus = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const body: IChangeOrderStatusBody = req.body;

      if (!isManualOrderStatusAllowed(body.status)) {
        throw new ConflictError(
          "SHIPPED status is applied by the shipment PICKED_UP event (G4), not manually",
          "ORDER_SHIPPED_REQUIRES_SHIPMENT",
        );
      }

      const result = await changeOrderStatus({
        orderId: id,
        nextStatus: body.status,
        changedByEmployeeId: req.employee!.id,
        reason: body.reason ?? null,
        note: body.note ?? null,
        ipAddress: req.ip ?? null,
        userAgent: req.get("user-agent") ?? null,
      });

      return ApiResponse.ok(
        res,
        "Order status updated successfully",
        result.order,
      );
    } catch (error) {
      next(error);
    }
  };
}
