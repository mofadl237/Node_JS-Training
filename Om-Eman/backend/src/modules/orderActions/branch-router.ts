import { Router } from "express";
import { authenticate, type IAuthRequest } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { validateBody, validateQuery } from "../../middlewares/validate.middleware.js";
import { prisma } from "../../config/prisma.js";
import { ApiResponse } from "../../shared/response.js";
import { priceBranchOrder, searchBranchPackages } from "../../services/branch-order-pricing.js";
import { createBranchOrder } from "../../services/branch-order.service.js";
import { branchCreate, branchDraft, branchSearch } from "./branch-validation.js";

const router = Router();
router.use(authenticate, authorize("OWNER", "ADMIN", "STAFF"));
router.get("/packages", validateQuery(branchSearch), async (req, res) => {
  const { q } = branchSearch.parse(req.query);
  return ApiResponse.ok(res, "Available packages", await searchBranchPackages(q));
});
router.post("/quote", validateBody(branchDraft), async (req: IAuthRequest, res) => {
  const { quote } = await priceBranchOrder(prisma, req.body);
  return ApiResponse.ok(res, "Branch order quote", { ...quote, missingCost: req.employee?.role === "OWNER" && quote.missingCost });
});
router.post("/create", validateBody(branchCreate), async (req: IAuthRequest, res) => {
  const order = await createBranchOrder(req.body, req.employee!.id);
  return ApiResponse.created(res, "Branch order created", order);
});

export default router;
