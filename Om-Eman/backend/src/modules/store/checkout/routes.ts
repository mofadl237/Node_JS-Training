import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticateCustomer, optionalCustomer } from "../../../middlewares/customer-auth.middleware.js";
import { validateBody } from "../../../middlewares/validate.middleware.js";
import { StoreCheckoutController } from "./controller.js";
import { checkoutQuoteSchema, guestCheckoutSchema } from "./validation.js";

const router = Router();
const controller = new StoreCheckoutController();

// Creating orders from the public internet needs a tighter limit than reads.
const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many checkout attempts. Try again later.",
    code: "TOO_MANY_REQUESTS",
  },
});

// Quotes are read-only calculations: allow more requests than order writes,
// but still bound public CPU/database work.
const quoteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many quote attempts. Try again later.",
    code: "TOO_MANY_REQUESTS",
  },
});

router.post(
  "/checkout/quote",
  quoteLimiter,
  optionalCustomer,
  validateBody(checkoutQuoteSchema),
  controller.quote,
);
router.post(
  "/checkout",
  checkoutLimiter,
  (req, res, next) => req.headers.authorization ? authenticateCustomer(req, res, next) : next(),
  validateBody(guestCheckoutSchema),
  controller.checkout,
);

export default router;
