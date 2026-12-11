import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { paymentIdParamSchema } from "../payment/validation.js";
import { PaymentActionsController } from "./controller.js";
import {
  confirmPaymentSchema,
  rejectPaymentSchema,
} from "./validation.js";

const router = Router();
const controller = new PaymentActionsController();

router.post(
  "/:id/confirm",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(paymentIdParamSchema),
  validateBody(confirmPaymentSchema),
  controller.confirm,
);

router.post(
  "/:id/reject",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(paymentIdParamSchema),
  validateBody(rejectPaymentSchema),
  controller.reject,
);

export default router;
