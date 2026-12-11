import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { ShipmentActionsController } from "./controller.js";
import {
  changeShipmentStatusSchema,
  codSettlementSchema,
  createShipmentActionSchema,
  shipmentIdParamSchema,
} from "./validation.js";

const router = Router();
const controller = new ShipmentActionsController();

router.post(
  "/",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateBody(createShipmentActionSchema),
  controller.create,
);

router.post(
  "/:id/status",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(shipmentIdParamSchema),
  validateBody(changeShipmentStatusSchema),
  controller.changeStatus,
);

router.post(
  "/:id/cod-settlement",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(shipmentIdParamSchema),
  validateBody(codSettlementSchema),
  controller.settleCod,
);

export default router;
