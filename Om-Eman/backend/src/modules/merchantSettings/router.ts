import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { MerchantSettingsController } from "./controller.js";
import {
  merchantSettingKeyParamSchema,
  putMerchantSettingBodySchema,
  validateMerchantSettingValue,
} from "./validation.js";

const router = Router();
const controller = new MerchantSettingsController();

router.get(
  "/",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  controller.list,
);

router.get(
  "/:key",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(merchantSettingKeyParamSchema),
  controller.getByKey,
);

router.put(
  "/:key",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(merchantSettingKeyParamSchema),
  validateBody(putMerchantSettingBodySchema),
  validateMerchantSettingValue,
  controller.put,
);

export default router;
