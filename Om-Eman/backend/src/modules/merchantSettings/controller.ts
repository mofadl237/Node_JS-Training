import { EEmployeeRole } from "@prisma/client";
import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import { ONLINE_PAYMENT_DESTINATIONS_KEY, type TManagedSettingKey } from "../../shared/managed-settings.js";
import { ForbiddenError } from "../../shared/errors.js";
import {
  getMerchantSetting,
  listMerchantSettings,
  upsertMerchantSetting,
  type IMerchantSettingActor,
} from "../../services/merchant-settings.service.js";
import type { IPutMerchantSettingBody } from "./validation.js";

function keyFrom(req: IAuthRequest): TManagedSettingKey {
  const raw = req.params["key"];
  return (Array.isArray(raw) ? raw[0] : raw) as TManagedSettingKey;
}

function actorFrom(req: IAuthRequest): IMerchantSettingActor {
  return {
    employeeId: req.employee!.id,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

export class MerchantSettingsController {
  list = async (
    _req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await listMerchantSettings();
      return ApiResponse.ok(res, "Merchant settings fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  getByKey = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await getMerchantSetting(keyFrom(req));
      return ApiResponse.ok(res, "Merchant setting fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  put = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const key = keyFrom(req);
      if (key === ONLINE_PAYMENT_DESTINATIONS_KEY && req.employee?.role !== EEmployeeRole.OWNER) {
        throw new ForbiddenError("Only the owner can change payment destinations", "FORBIDDEN");
      }
      const body = req.body as IPutMerchantSettingBody;
      const result = await upsertMerchantSetting(
        key,
        body.value as Record<string, unknown>,
        body.reason ?? null,
        actorFrom(req),
      );
      return ApiResponse.ok(
        res,
        result.changed
          ? "Merchant setting saved successfully"
          : "Merchant setting unchanged",
        result,
      );
    } catch (error) {
      next(error);
    }
  };
}
