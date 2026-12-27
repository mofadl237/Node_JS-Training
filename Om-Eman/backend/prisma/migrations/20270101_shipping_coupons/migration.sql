BEGIN;

ALTER TABLE "Promotion" ADD COLUMN IF NOT EXISTS "shippingMode" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "shippingCouponDiscount" DECIMAL(18,4) NOT NULL DEFAULT 0
  CHECK ("shippingCouponDiscount" >= 0);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Promotion"'::regclass AND conname='Promotion_shipping_mode') THEN
    ALTER TABLE "Promotion" ADD CONSTRAINT "Promotion_shipping_mode" CHECK (
      "shippingMode" IS NULL OR ("promotionType"='COUPON' AND id<>'oe-family-reward' AND (
        ("shippingMode"='AMOUNT_OFF' AND "discountType"='FIXED' AND value>0) OR
        ("shippingMode"='SET_PRICE' AND "discountType"='FIXED' AND value>=0 AND "maxDiscountAmount" IS NULL) OR
        ("shippingMode"='PERCENT_OFF' AND "discountType"='PERCENTAGE' AND value>0 AND value<=100)
      ))
    );
  END IF;
END $$;

COMMIT;
