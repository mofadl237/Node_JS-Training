import type { NextFunction, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import {
  issueInvoice,
  voidInvoice,
  type IInvoiceActor,
} from "../../services/invoice-actions.service.js";
import type {
  IIssueInvoiceBody,
  IVoidInvoiceBody,
} from "./validation.js";

function invoiceIdFrom(req: IAuthRequest): string {
  const rawId = req.params["id"];
  return Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
}

function actorFrom(req: IAuthRequest): IInvoiceActor {
  return {
    employeeId: req.employee!.id,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

export class InvoiceActionsController {
  issue = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const body: IIssueInvoiceBody = req.body;
      const invoice = await issueInvoice(body.orderId, actorFrom(req));
      return ApiResponse.created(
        res,
        "Invoice issued successfully",
        invoice,
      );
    } catch (error) {
      next(error);
    }
  };

  voidInvoice = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const body: IVoidInvoiceBody = req.body;
      const invoice = await voidInvoice(
        invoiceIdFrom(req),
        body,
        actorFrom(req),
      );
      return ApiResponse.ok(
        res,
        "Invoice voided successfully",
        invoice,
      );
    } catch (error) {
      next(error);
    }
  };
}
