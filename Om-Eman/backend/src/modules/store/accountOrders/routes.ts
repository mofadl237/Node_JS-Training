import { Router } from "express";
import { z } from "zod";
import { authenticateCustomer, type ICustomerAuthRequest } from "../../../middlewares/customer-auth.middleware.js";
import { validateQuery } from "../../../middlewares/validate.middleware.js";
import { ApiResponse } from "../../../shared/response.js";
import { getAccountOrders } from "./service.js";

const router = Router();
const page = z.coerce.number().int().min(1).max(100000).default(1);
const querySchema = z.strictObject({ currentPage: page, historyPage: page });

router.get("/", authenticateCustomer, validateQuery(querySchema), async (req: ICustomerAuthRequest, res) => {
  res.set("Cache-Control", "private, no-store");
  const orders = await getAccountOrders(req.customer!.id, Number(req.query.currentPage), Number(req.query.historyPage));
  return ApiResponse.ok(res, "Account orders retrieved", orders);
});

export default router;
