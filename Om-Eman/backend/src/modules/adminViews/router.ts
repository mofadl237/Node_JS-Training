import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware.js";
import { AdminViewsController } from "./controller.js";
import {
  adminOrderIdParamSchema,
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
  "/orders/:id",
  validateParams(adminOrderIdParamSchema),
  controller.getOrder,
);

router.get(
  "/products",
  validateQuery(listAdminProductsQuerySchema),
  controller.listProducts,
);

export default router;
