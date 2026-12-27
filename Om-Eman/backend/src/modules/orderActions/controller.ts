import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ConflictError, ForbiddenError } from "../../shared/errors.js";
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
      if (req.employee?.role === "STAFF" && !["CONFIRMED", "PREPARING"].includes(body.status)) {
        throw new ForbiddenError("Restricted order action", "FORBIDDEN");
      }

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

      const { orderNumber, status, paymentStatus, placedAt, confirmedAt, preparedAt, shippedAt,
        deliveredAt, canceledAt, cancelReason, grandTotal, updatedAt } = result.order;
      return ApiResponse.ok(
        res,
        "Order status updated successfully",
        { id, orderNumber, status, paymentStatus, placedAt, confirmedAt, preparedAt, shippedAt,
          deliveredAt, canceledAt, cancelReason, grandTotal, updatedAt },
      );
    } catch (error) {
      next(error);
    }
  };
}
