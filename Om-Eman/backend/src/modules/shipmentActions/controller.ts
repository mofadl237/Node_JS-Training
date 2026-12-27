import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import { ForbiddenError } from "../../shared/errors.js";
import {
  changeShipmentStatus,
  createShipment,
  type IShipmentActor,
} from "../../services/shipment-actions.service.js";
import { settleCod } from "../../services/cod-settlement.service.js";
import { recordShipmentCost } from "../../services/shipment-cost.service.js";
import type {
  IChangeShipmentStatusBody,
  ICodSettlementBody,
  ICreateShipmentActionBody,
} from "./validation.js";

function shipmentIdFrom(req: IAuthRequest): string {
  const rawId = req.params["id"];
  return Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
}

function actorFrom(req: IAuthRequest): IShipmentActor {
  return {
    employeeId: req.employee!.id,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

export class ShipmentActionsController {
  recordCost = async (req: IAuthRequest, res: Response): Promise<Response> => {
    const result = await recordShipmentCost(shipmentIdFrom(req), req.body.actualCost, actorFrom(req));
    return ApiResponse.ok(res, "Shipment cost recorded", result);
  };

  create = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const body: ICreateShipmentActionBody = req.body;
      if (req.employee?.role === "STAFF" && body.issueInvoice) throw new ForbiddenError("Invoice access denied", "FORBIDDEN");
      const result = await createShipment(body, actorFrom(req));
      return ApiResponse.created(
        res,
        "Shipment created successfully",
        result.shipment,
      );
    } catch (error) {
      next(error);
    }
  };

  changeStatus = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const body: IChangeShipmentStatusBody = req.body;
      if (req.employee?.role === "STAFF" && body.status === "CANCELED") throw new ForbiddenError("Cancellation denied", "FORBIDDEN");
      const result = await changeShipmentStatus(
        shipmentIdFrom(req),
        body,
        actorFrom(req),
      );
      return ApiResponse.ok(
        res,
        "Shipment status updated successfully",
        result.shipment,
      );
    } catch (error) {
      next(error);
    }
  };

  settleCod = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const body: ICodSettlementBody = req.body;
      const result = await settleCod(
        shipmentIdFrom(req),
        body,
        actorFrom(req),
      );
      return ApiResponse.ok(
        res,
        "COD settled successfully",
        result.shipment,
      );
    } catch (error) {
      next(error);
    }
  };
}
