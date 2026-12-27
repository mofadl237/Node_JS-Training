import type { NextFunction, Response } from "express";
import { ApiResponse } from "../../../shared/response.js";
import { InternalServerError } from "../../../shared/errors.js";
import type { ICustomerAuthRequest } from "../../../middlewares/customer-auth.middleware.js";
import { createGuestOrder } from "../../../services/guest-checkout.service.js";
import { getCheckoutQuote } from "../../../services/checkout-quote.service.js";
import { checkoutQuoteResponseSchema } from "./validation.js";

export class StoreCheckoutController {
  quote = async (
    req: ICustomerAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await getCheckoutQuote(req.body, {
        customerId: req.customer?.id ?? "",
      });
      const parsed = checkoutQuoteResponseSchema.safeParse(result);
      if (!parsed.success) {
        throw new InternalServerError(
          "Checkout quote response violated its public contract",
        );
      }
      return ApiResponse.ok(
        res,
        "Checkout quote calculated successfully",
        parsed.data,
      );
    } catch (error) {
      next(error);
    }
  };

  checkout = async (
    req: ICustomerAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await createGuestOrder({
        ...req.body,
        // Never trust a client-supplied IP: take it from the request.
        clientIp: req.ip,
        clientUserAgent: req.headers["user-agent"],
      }, req.customer ? {
        customerId: req.customer.id,
        email: req.customer.email,
        locale: req.acceptsLanguages("ar", "en") === "en" ? "en" : "ar",
      } : undefined);
      return ApiResponse.created(
        res,
        "Order placed successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };
}
