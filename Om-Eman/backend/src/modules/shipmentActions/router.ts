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
  actualCostSchema,
  changeShipmentStatusSchema,
  codSettlementSchema,
  createShipmentActionSchema,
  shipmentIdParamSchema,
} from "./validation.js";

const router = Router();
const controller = new ShipmentActionsController();

router.post("/:id/actual-cost", authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(shipmentIdParamSchema), validateBody(actualCostSchema), controller.recordCost);

router.post(
  "/",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN, EEmployeeRole.STAFF),
  validateBody(createShipmentActionSchema),
  controller.create,
);

router.post(
  "/:id/status",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN, EEmployeeRole.STAFF),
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
