import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import { InvoiceActionsController } from "./controller.js";
import { ApiResponse } from "../../shared/response.js";
import { invoiceDeliveryStatus, retryInvoice } from "../../services/invoice-delivery.js";
import { invoiceSnapshot, invoiceFilename } from "../../services/invoicePdf/snapshot.js";
import { renderInvoicePdf } from "../../services/invoicePdf/render.js";
import {
  invoiceIdParamSchema,
  issueInvoiceSchema,
  voidInvoiceSchema,
} from "./validation.js";

const router = Router();
const controller = new InvoiceActionsController();
const access = [authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), validateParams(invoiceIdParamSchema)];

router.get("/:id/pdf", ...access, async (req, res) => {
  const { id } = invoiceIdParamSchema.parse(req.params);
  const invoice = await invoiceSnapshot(id);
  const pdf = await renderInvoicePdf(invoice);
  return res.set("Cache-Control", "private, no-store").attachment(invoiceFilename(invoice.invoiceNumber)).send(pdf);
});

router.get("/:id/delivery", ...access, async (req, res) => {
  const { id } = invoiceIdParamSchema.parse(req.params);
  return ApiResponse.ok(res, "Invoice delivery", await invoiceDeliveryStatus(id));
});
router.post("/:id/retry-delivery", ...access, async (req, res) => {
  const { id } = invoiceIdParamSchema.parse(req.params);
  return ApiResponse.ok(res, "Retry invoice delivery", await retryInvoice(id));
});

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
