import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware.js";
import { AdminViewsController } from "./controller.js";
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
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateQuery(paymentPeriodSchema),
  controller.getPaymentSummary,
);

export default router;
