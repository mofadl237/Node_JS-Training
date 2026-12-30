import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware.js";
import { ProductImageController } from "./controller.js";
import { reconcileImages } from "./cloud.js";
import { ApiResponse } from "../../shared/response.js";
import { z } from "zod";
import {
  createProductImageSchema,
  listProductImageQuerySchema,
  productImageIdParamSchema,
  reorderProductImagesSchema,
  updateProductImageSchema,
} from "./validation.js";

const router = Router();
router.post("/sync", authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateBody(z.strictObject({ productId: z.string().min(1).max(64) })), async (req, res) => {
    ApiResponse.ok(res, "Synchronized", await reconcileImages(req.body.productId));
  });
const controller = new ProductImageController();

router.get(
  "/",
  authenticate, validateQuery(listProductImageQuerySchema),
  controller.list,
);
router.get(
  "/:id",
  authenticate, validateParams(productImageIdParamSchema),
  controller.getById,
);

router.post(
  "/",
  authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), validateBody(createProductImageSchema),
  controller.create,
);
router.post(
  "/:id/set-primary",
  authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), validateParams(productImageIdParamSchema),
  controller.setPrimary,
);
router.post(
  "/reorder",
  authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), validateBody(reorderProductImagesSchema),
  controller.reorder,
);
router.patch(
  "/:id",
  authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), validateParams(productImageIdParamSchema),
  validateBody(updateProductImageSchema),
  controller.update,
);
router.delete(
  "/:id",
  authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), validateParams(productImageIdParamSchema),
  controller.remove,
);

export default router;
