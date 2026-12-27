BEGIN;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "giftCode" UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX IF NOT EXISTS "Order_giftCode_key" ON "Order"("giftCode");
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "unsubscribeCode" UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX IF NOT EXISTS "Customer_unsubscribeCode_key" ON "Customer"("unsubscribeCode");

CREATE TABLE IF NOT EXISTS "MailCampaign" (
  id UUID PRIMARY KEY, subject TEXT NOT NULL, heading TEXT NOT NULL, body TEXT NOT NULL,
  "buttonLabel" TEXT NOT NULL, path TEXT NOT NULL, "personalized" BOOLEAN NOT NULL,
  "employeeId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS "MailRecipient" (
  "campaignId" UUID NOT NULL REFERENCES "MailCampaign"(id) ON DELETE CASCADE,
  "customerId" TEXT NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
  email TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'PENDING',
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("campaignId", "customerId"), UNIQUE ("campaignId",email),
  CHECK (status IN ('PENDING','SENDING','SENT','FAILED','SKIPPED','UNKNOWN'))
);
CREATE INDEX IF NOT EXISTS "MailRecipient_status_updatedAt_idx" ON "MailRecipient"(status,"updatedAt");
COMMIT;
