BEGIN;
INSERT INTO "Promotion" (id, name, description, "promotionType", "discountType", value, "startsAt", "usageLimitPerCustomer", "isActive", "updatedAt")
VALUES ('oe-family-reward', 'هدية عيلة أم إيمان ٥٪', 'كود شخصي بعد التسليم، مرة واحدة للحساب المؤكد. أوقف العرض لتعطيل الهدية.',
  'COUPON', 'PERCENTAGE', 5, now() AT TIME ZONE 'UTC', 1, true, now() AT TIME ZONE 'UTC')
ON CONFLICT (id) DO NOTHING;
INSERT INTO "Coupon" (id, "promotionId", code, "perCustomerLimit", "isActive", "updatedAt")
VALUES ('oe-family-coupon', 'oe-family-reward', 'OE-FAMILY-AUTO-5', 1, true, now() AT TIME ZONE 'UTC')
ON CONFLICT (id) DO NOTHING;
CREATE UNIQUE INDEX IF NOT EXISTS "PromotionRedemption_family_once" ON "PromotionRedemption"("customerId")
  WHERE "promotionId"='oe-family-reward';
COMMIT;
