import { setTimeout as pause } from "node:timers/promises";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { isEmailConfigured, sendEmail } from "../../config/email.js";
import { logger } from "../../utils/logger/index.js";
import { giftUrl } from "../../services/order-gift.js";
import { renderEmailLayout, renderEmailText, type IEmailLayoutInput } from "../store/auth/email-layout.js";

interface IJob { customerId: string; campaignId: string }
let running = false;

async function deliver(job: IJob) {
  const row = await prisma.mailRecipient.findUnique({
    where: { campaignId_customerId: job },
    select: { campaign: true, email: true, customer: { select: {
      email: true, firstName: true, marketingConsent: true, emailVerifiedAt: true, status: true, isGuest: true,
      unsubscribeCode: true, orders: { where: { status: { not: "CANCELED" } },
        select: { giftCode: true }, orderBy: [{ placedAt: "desc" }, { id: "desc" }], take: 1 },
    } } },
  });
  if (!row) return "SKIPPED";
  const { campaign, customer, email } = row;
  if (!customer.marketingConsent || customer.status !== "ACTIVE" || customer.email?.trim().toLowerCase() !== email) return "SKIPPED";
  const verifiedAccount = !customer.isGuest && !!customer.emailVerifiedAt;
  if (!verifiedAccount && !(await prisma.$queryRaw<unknown[]>`SELECT 1 FROM "NewsletterConfirmation"
    WHERE email=${email} AND subscriber=${job.customerId}`).length) return "SKIPPED";
  const latest = verifiedAccount ? customer.orders[0] : undefined;
  const unsubscribeUrl = `${env.FRONTEND_URL}/ar/unsubscribe#${customer.unsubscribeCode}`;
  const layout: IEmailLayoutInput = {
    locale: "ar", brand: "عطارة أم إيمان", heading: campaign.heading, preheader: campaign.subject,
    greeting: verifiedAccount && customer.firstName ? `أهلًا يا ${customer.firstName}،` : "أهلًا بيك في عيلة أم إيمان،",
    paragraphs: campaign.body.split(/\r?\n/).filter(Boolean), ctaLabel: campaign.buttonLabel,
    ctaUrl: campaign.personalized && latest ? giftUrl(latest.giftCode) : `${env.FRONTEND_URL}${campaign.path}`,
    fallbackLabel: "لو الزر ما فتحش، ده الرابط:", notes: [], unsubscribeUrl,
    footer: "وصلتك الرسالة دي لأنك اشتركت في عروض أم إيمان. إلغاء الاشتراك مش بيأثر على رسائل طلباتك.",
  };
  const sent = await sendEmail({ to: email, subject: campaign.subject, text: renderEmailText(layout), html: renderEmailLayout(layout) });
  return sent ? "SENT" : "FAILED";
}

export async function drainCampaigns() {
  if (running || !isEmailConfigured) return;
  running = true;
  try {
    await prisma.mailRecipient.updateMany({ where: { status: "SENDING", updatedAt: { lt: new Date(Date.now() - 600000) } },
      data: { status: "UNKNOWN" } });
    while (true) {
      const [job] = await prisma.$queryRaw<IJob[]>`WITH picked AS (
        SELECT "customerId", "campaignId" FROM "MailRecipient" WHERE status='PENDING'
        ORDER BY "updatedAt", "customerId" LIMIT 1 FOR UPDATE SKIP LOCKED
      ) UPDATE "MailRecipient" r SET status='SENDING', "updatedAt"=now() AT TIME ZONE 'UTC'
        FROM picked WHERE r."customerId"=picked."customerId" AND r."campaignId"=picked."campaignId"
        RETURNING r."campaignId",r."customerId"`;
      if (!job) break;
      const status = await deliver(job).catch(() => "FAILED");
      await prisma.mailRecipient.updateMany({ where: { ...job, status: "SENDING" }, data: { status } });
      await pause(1000);
    }
  } catch {
    logger.warn("Campaign queue unavailable; will resume on the next tick");
  } finally { running = false; }
}
