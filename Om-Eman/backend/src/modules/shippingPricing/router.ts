import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { ShippingPricingController } from "./controller.js";
import {
  saveGovernoratePriceSchema,
  saveShippingBaseSchema,
  shippingPricingLocationIdSchema,
} from "./validation.js";

const router = Router();
const controller = new ShippingPricingController();

router.get(
  "/",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  controller.getState,
);
router.put(
  "/base",
  authenticate,
  authorize(EEmployeeRole.OWNER),
  validateBody(saveShippingBaseSchema),
  controller.putBase,
);
router.put(
  "/overrides/:locationId",
  authenticate,
  authorize(EEmployeeRole.OWNER),
  validateParams(shippingPricingLocationIdSchema),
  validateBody(saveGovernoratePriceSchema),
  controller.putOverride,
);

export default router;
