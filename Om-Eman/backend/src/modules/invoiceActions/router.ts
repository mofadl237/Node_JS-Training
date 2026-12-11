import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { InvoiceActionsController } from "./controller.js";
import {
  invoiceIdParamSchema,
  issueInvoiceSchema,
  voidInvoiceSchema,
} from "./validation.js";

const router = Router();
const controller = new InvoiceActionsController();

router.post(
  "/",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateBody(issueInvoiceSchema),
  controller.issue,
);

router.post(
  "/:id/void",
  authenticate,
  authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN),
  validateParams(invoiceIdParamSchema),
  validateBody(voidInvoiceSchema),
  controller.voidInvoice,
);

export default router;
