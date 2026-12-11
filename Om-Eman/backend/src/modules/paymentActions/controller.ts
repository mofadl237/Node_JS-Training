import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import {
  confirmPayment,
  rejectPayment,
  type IPaymentReviewActor,
} from "../../services/payment-review.service.js";
import type { IRejectPaymentBody } from "./validation.js";

function paymentIdFrom(req: IAuthRequest): string {
  const rawId = req.params["id"];
  return Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
}

function actorFrom(req: IAuthRequest): IPaymentReviewActor {
  return {
    employeeId: req.employee!.id,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

export class PaymentActionsController {
  confirm = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await confirmPayment(paymentIdFrom(req), actorFrom(req));
      return ApiResponse.ok(res, "Payment confirmed successfully", result);
    } catch (error) {
      next(error);
    }
  };

  reject = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const body: IRejectPaymentBody = req.body;
      const result = await rejectPayment(
        paymentIdFrom(req),
        body.reason,
        actorFrom(req),
      );
      return ApiResponse.ok(res, "Payment rejected successfully", result);
    } catch (error) {
      next(error);
    }
  };
}
