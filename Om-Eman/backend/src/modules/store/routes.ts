import { Router } from "express";
import { z } from "zod";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import { getGift } from "../../services/order-gift.js";
import authRouter from "./auth/routes.js";
import accountOrdersRouter from "./accountOrders/routes.js";
import checkoutRouter from "./checkout/routes.js";
import trackRouter from "./track/routes.js";
import cartRouter from "./cart/routes.js";
import searchRouter from "./search/routes.js";
import paymentRouter from "./payments/routes.js";
import productRouter from "./products/routes.js";
import categoriesRouter from "./categories/routes.js";
import settingsRouter from "./settings/routes.js";
import contentRouter from "./content/routes.js";
import sitemapRouter from "./sitemap/routes.js";
import shippingRouter from "./shipping/routes.js";
import couponsRouter from "./coupons/routes.js";
import locationsRouter from "../locations/router.js";

// Public/customer-facing storefront API. Mounted under /api/store.
// Dashboard endpoints live in the generated modules, not here.
const router = Router();

router.post("/gift", validateBody(z.strictObject({ code: z.uuid() })), async (req, res) =>
  ApiResponse.ok(res.set("Cache-Control", "private, no-store"), "Order gift", await getGift(req.body.code)));

router.use("/auth", authRouter);
router.use("/account/orders", accountOrdersRouter);
router.use("/", checkoutRouter);
router.use("/", trackRouter);
router.use("/", cartRouter);
router.use("/", searchRouter);
router.use("/", paymentRouter);
router.use("/", productRouter);
router.use("/", categoriesRouter);
router.use("/", settingsRouter);
router.use("/", contentRouter);
router.use("/", sitemapRouter);
router.use("/", shippingRouter);
router.use("/", couponsRouter);
router.use("/locations", locationsRouter);

export default router;
