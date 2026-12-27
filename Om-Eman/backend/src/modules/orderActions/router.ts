import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { orderIdParamSchema } from "../order/validation.js";
import { OrderActionsController } from "./controller.js";
import { changeOrderStatusSchema } from "./validation.js";
import branchRouter from "./branch-router.js";

const router = Router();
const controller = new OrderActionsController();
router.use("/branch", branchRouter);

router.post(
  "/:id/status",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN, EEmployeeRole.STAFF),
  validateParams(orderIdParamSchema),
  validateBody(changeOrderStatusSchema),
  controller.changeStatus,
);

export default router;
