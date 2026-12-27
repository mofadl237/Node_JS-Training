import { Router } from "express";
import { authenticate, type IAuthRequest } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { validateBody, validateQuery } from "../../middlewares/validate.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import { expenseId, expenseInput, monthQuery, movementInput } from "./validation.js";
import { addExpense, monthlyExpenses, voidExpense } from "./expenses.js";
import { moveStock, readInventory } from "./inventory.js";
import { reconcile, reconcileSchema } from "./reconcile.js";
import { addMember, changeMember, listTeam, teamChange, teamInput } from "./team.js";
import { campaignSchema } from "../campaigns/validation.js";
import { campaignSummary, queueCampaign } from "../campaigns/service.js";

const router = Router();
router.use(authenticate, authorize("OWNER"), (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
router.post("/reconcile", validateBody(reconcileSchema), async (req: IAuthRequest, res) =>
  ApiResponse.ok(res, "Order cost recorded", await reconcile(req.body, req.employee!.id)));
router.get("/expenses", validateQuery(monthQuery), async (req, res) =>
  ApiResponse.ok(res, "Expense ledger", await monthlyExpenses(monthQuery.parse(req.query).month)));
router.post("/expenses", validateBody(expenseInput), async (req: IAuthRequest, res) =>
  ApiResponse.created(res, "Expense recorded", await addExpense(req.body, req.employee!.id)));
router.post("/expenses/void", validateBody(expenseId), async (req: IAuthRequest, res) =>
  ApiResponse.ok(res, "Expense voided", await voidExpense(req.body.id, req.employee!.id)));
router.get("/inventory", validateQuery(monthQuery), async (req, res) =>
  ApiResponse.ok(res, "Stock balances", await readInventory(monthQuery.parse(req.query).month)));
router.post("/inventory", validateBody(movementInput), async (req: IAuthRequest, res) =>
  ApiResponse.created(res, "Stock movement recorded", await moveStock(req.body, req.employee!.id)));
router.get("/campaigns", async (_req, res) => ApiResponse.ok(res, "Campaigns", await campaignSummary()));
router.post("/campaigns", validateBody(campaignSchema), async (req: IAuthRequest, res) =>
  ApiResponse.created(res, "Campaign queued", await queueCampaign(req.body, req.employee!.id)));
router.get("/team", async (_req, res) => ApiResponse.ok(res, "Employees", await listTeam()));
router.post("/team", validateBody(teamInput), async (req: IAuthRequest, res) =>
  ApiResponse.created(res, "Employee created", await addMember(req.body, req.employee!.id)));
router.patch("/team", validateBody(teamChange), async (req: IAuthRequest, res) =>
  ApiResponse.ok(res, "Access updated", await changeMember(req.body, req.employee!.id)));

export default router;
