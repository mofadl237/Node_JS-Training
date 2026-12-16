import { EEmployeeRole } from "@prisma/client";
import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ForbiddenError } from "../../shared/errors.js";
import { ApiResponse } from "../../shared/response.js";
import {
  getShippingPricingState,
  saveGovernorateShippingPrice,
  saveShippingBasePrice,
} from "./service.js";
import type {
  ISaveGovernoratePriceInput,
  ISaveShippingBaseInput,
} from "./validation.js";

function actorFrom(req: IAuthRequest) {
  return {
    employeeId: req.employee!.id,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

export class ShippingPricingController {
  getState = async (
    _req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const state = await getShippingPricingState();
      return ApiResponse.ok(res, "Shipping pricing fetched successfully", state);
    } catch (error) {
      next(error);
    }
  };

  putBase = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      if (req.employee?.role !== EEmployeeRole.OWNER) {
        throw new ForbiddenError("Only the owner can change pricing", "FORBIDDEN");
      }
      const result = await saveShippingBasePrice(
        req.body as ISaveShippingBaseInput,
        actorFrom(req),
      );
      return ApiResponse.ok(res, "Base shipping price saved", result);
    } catch (error) {
      next(error);
    }
  };

  putOverride = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      if (req.employee?.role !== EEmployeeRole.OWNER) {
        throw new ForbiddenError("Only the owner can change pricing", "FORBIDDEN");
      }
      const locationId = String(req.params["locationId"] ?? "");
      const result = await saveGovernorateShippingPrice(
        locationId,
        req.body as ISaveGovernoratePriceInput,
        actorFrom(req),
      );
      return ApiResponse.ok(res, "Governorate shipping price saved", result);
    } catch (error) {
      next(error);
    }
  };
}
