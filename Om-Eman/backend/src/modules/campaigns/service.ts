import { Prisma } from "@prisma/client";
import { isEmailConfigured } from "../../config/email.js";
import { prisma } from "../../config/prisma.js";
import { ConflictError } from "../../shared/errors.js";
import type { ICampaign } from "./validation.js";
import { drainCampaigns } from "./worker.js";

const audience = Prisma.sql`
  SELECT DISTINCT ON (lower(trim(email))) id, lower(trim(email)) AS email
  FROM "Customer" c WHERE status='ACTIVE' AND ((NOT "isGuest" AND "emailVerifiedAt" IS NOT NULL)
    OR EXISTS (SELECT 1 FROM "NewsletterConfirmation" n WHERE n.subscriber=c.id AND n.email=lower(trim(c.email))))
    AND "marketingConsent" AND email IS NOT NULL AND trim(email) <> ''
  ORDER BY lower(trim(email)), "emailVerifiedAt" DESC, id`;

export async function campaignSummary() {
  const [counts, rows] = await Promise.all([
    prisma.$queryRaw<{ total: number }[]>`SELECT count(*)::int AS total FROM (${audience}) subscribers`,
    prisma.$queryRaw`SELECT c.id, c.subject, to_char(c."createdAt",'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS at,
        count(r.email)::int AS total, count(*) FILTER (WHERE r.status='SENT')::int AS sent,
        count(*) FILTER (WHERE r.status='FAILED')::int AS failed,
        count(*) FILTER (WHERE r.status='UNKNOWN')::int AS unknown,
        count(*) FILTER (WHERE r.status='SKIPPED')::int AS skipped,
        count(*) FILTER (WHERE r.status IN ('PENDING','SENDING'))::int AS pending
      FROM (SELECT * FROM "MailCampaign" ORDER BY "createdAt" DESC LIMIT 30) c
      LEFT JOIN "MailRecipient" r ON r."campaignId"=c.id GROUP BY c.id,c.subject,c."createdAt" ORDER BY c."createdAt" DESC`,
  ]);
  return { subscribers: counts[0]?.total ?? 0, configured: isEmailConfigured, rows };
}

export async function queueCampaign(input: ICampaign, employeeId: string) {
  if (!isEmailConfigured) throw new ConflictError("SMTP unavailable", "SMTP_UNAVAILABLE");
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${input.id}))`;
    if (await tx.mailCampaign.findUnique({ where: { id: input.id } })) return;
    await tx.mailCampaign.create({ data: { ...input, employeeId } });
    const total = await tx.$executeRaw`INSERT INTO "MailRecipient" ("campaignId", "customerId",email)
      SELECT ${input.id}::uuid, id,email FROM (${audience}) subscribers`;
    if (!total) throw new ConflictError("No subscribers", "NO_SUBSCRIBERS");
    await tx.auditLog.create({ data: { actorEmployeeId: employeeId, action: "CAMPAIGN_QUEUED", module: "campaigns",
      entityType: "MailCampaign", entityId: input.id, newValues: { total } } });
  });
  void drainCampaigns();
  return { id: input.id };
}
