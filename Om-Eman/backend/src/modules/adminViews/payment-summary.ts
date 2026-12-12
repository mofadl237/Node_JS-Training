import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";

interface ICollectedAmounts {
  cod: string;
  online: string;
  instapay: string;
  bank: string;
  wallets: string;
  unclassified: string;
}

const amountSchema = z.string().regex(/^\d+(?:\.\d{1,4})?$/);
const summarySchema = z.object({
  cod: amountSchema,
  online: amountSchema,
  instapay: amountSchema,
  bank: amountSchema,
  wallets: amountSchema,
  unclassified: amountSchema,
  currency: z.string().min(1),
});

export async function getAdminPaymentSummary() {
  const [collected] = await prisma.$queryRaw<ICollectedAmounts[]>`
    WITH confirmed AS (
      SELECT p."amount", o."incentiveSnapshot"->>'onlinePaymentChannel' AS channel
      FROM "Payment" p JOIN "Order" o ON o."id" = p."orderId"
      WHERE p."method" = 'ONLINE_TRANSFER' AND p."status" = 'CONFIRMED'
    )
    SELECT
      (SELECT COALESCE(SUM("codCollected"), 0)::text FROM "Shipment" WHERE "codSettledAt" IS NOT NULL) AS cod,
      COALESCE(SUM("amount"), 0)::text AS online,
      COALESCE(SUM("amount") FILTER (WHERE channel = 'INSTAPAY'), 0)::text AS instapay,
      COALESCE(SUM("amount") FILTER (WHERE channel = 'BANK_TRANSFER'), 0)::text AS bank,
      COALESCE(SUM("amount") FILTER (WHERE channel IN ('VODAFONE_CASH', 'WALLET')), 0)::text AS wallets,
      COALESCE(SUM("amount") FILTER (WHERE channel IS NULL OR channel NOT IN ('INSTAPAY', 'BANK_TRANSFER', 'WALLET', 'VODAFONE_CASH')), 0)::text AS unclassified
    FROM confirmed
  `;

  return summarySchema.parse({ ...collected, currency: env.DEFAULT_CURRENCY });
}
