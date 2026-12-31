import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticateCustomer, type ICustomerAuthRequest } from "../../../middlewares/customer-auth.middleware.js";
import { z } from "zod";
import { prisma } from "../../../config/prisma.js";
import { ApiResponse } from "../../../shared/response.js";
import { validateBody } from "../../../middlewares/validate.middleware.js";
import { StoreAuthController } from "./controller.js";
import { newsletter, newsletterSchema } from "./newsletter.js";
import { checkoutAddresses } from "./checkout-addresses.js";
import {
  customerLoginSchema,
  forgotPasswordSchema,
  googleCredentialSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./validation.js";

const router = Router();
const controller = new StoreAuthController();

// Brute-force protection on every endpoint that grants something or proves an
// identity. Counted per IP; the store runs behind one proxy, so trustProxy is
// configured at the app level.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Try again later.",
    code: "TOO_MANY_REQUESTS",
  },
});

router.post("/register", authLimiter, validateBody(registerSchema), controller.register);
router.post("/verify-email", authLimiter, validateBody(verifyEmailSchema), controller.verifyEmail);
router.post("/resend-verification", authLimiter, validateBody(resendVerificationSchema), controller.resendVerification);
router.post("/login", authLimiter, validateBody(customerLoginSchema), controller.login);
router.post("/google", authLimiter, validateBody(googleCredentialSchema), controller.googleLogin);
router.post("/forgot-password", authLimiter, validateBody(forgotPasswordSchema), controller.forgotPassword);
router.post("/reset-password", authLimiter, validateBody(resetPasswordSchema), controller.resetPassword);
router.post("/logout", authenticateCustomer, controller.logout);
router.get("/me", authenticateCustomer, controller.me);
router.get("/checkout-addresses", authenticateCustomer, async (req: ICustomerAuthRequest, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  return ApiResponse.ok(res, "Checkout addresses", await checkoutAddresses(req.customer!.id));
});
router.patch("/offers", authenticateCustomer, validateBody(z.strictObject({ enabled: z.boolean() })),
  async (req: ICustomerAuthRequest, res) => {
    const data = await prisma.customer.update({ where: { id: req.customer!.id },
      data: { marketingConsent: req.body.enabled }, select: { marketingConsent: true } });
    return ApiResponse.ok(res, "Email preferences updated", data);
  });
const newsletterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: "draft-7", legacyHeaders: false,
  message: { success: false, code: "TOO_MANY_REQUESTS", message: "Try again later" },
});
router.post("/newsletter", newsletterLimiter, validateBody(newsletterSchema), async (req, res) => {
  return ApiResponse.ok(res, "Newsletter", await newsletter(req.body));
});

router.post("/unsubscribe", authLimiter, validateBody(z.strictObject({ code: z.uuid() })), async (req, res) => {
  const customer = await prisma.customer.findUnique({ where: { unsubscribeCode: req.body.code }, select: { email: true } });
  if (customer?.email) await prisma.customer.updateMany({ where: { email: { equals: customer.email, mode: "insensitive" } },
    data: { marketingConsent: false } });
  return ApiResponse.ok(res, "Unsubscribed", { marketingConsent: false });
});

export default router;
