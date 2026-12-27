import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware.js";
import { AdminViewsController } from "./controller.js";
import { prisma } from "../../config/prisma.js";
import { ApiResponse } from "../../shared/response.js";
import { getOverview, overviewQuery } from "./overview.js";
import { paymentPeriodSchema } from "./schemas/payment-summary.js";
import {
  adminOrderIdParamSchema,
  listAdminOrdersQuerySchema,
  listAdminProductsQuerySchema,
} from "./validation.js";

const router = Router();
const controller = new AdminViewsController();

router.use(
  authenticate,
  authorize(
    EEmployeeRole.OWNER,
    EEmployeeRole.ADMIN,
    EEmployeeRole.STAFF,
  ),
);

router.get("/new-orders", async (_req, res) => {
  const count = await prisma.order.count({ where: { status: "RECEIVED" } });
  return ApiResponse.ok(res.set("Cache-Control", "private, no-store"), "New orders", { count });
});

router.get("/overview", authorize(EEmployeeRole.OWNER), validateQuery(overviewQuery), async (req, res) => {
  const { month } = overviewQuery.parse(req.query);
  return ApiResponse.ok(res.set("Cache-Control", "private, no-store"), "Monthly overview", await getOverview(month));
});

router.get(
  "/orders",
  validateQuery(listAdminOrdersQuerySchema),
  controller.listOrders,
);

router.get(
  "/orders/:id",
  validateParams(adminOrderIdParamSchema),
  controller.getOrder,
);

router.get(
  "/products",
  validateQuery(listAdminProductsQuerySchema),
  controller.listProducts,
);

router.get(
  "/payments/summary",
  authorize(EEmployeeRole.OWNER),
  validateQuery(paymentPeriodSchema),
  controller.getPaymentSummary,
);

export default router;
