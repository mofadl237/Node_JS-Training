import { z } from "zod";
import { SITE_URL } from "@/lib/config";

const headline = z.string().trim().min(2).max(120).regex(/^[^\r\n]+$/);
const count = z.number().int().nonnegative();
export const campaignSchema = z.strictObject({
  id: z.uuid(), subject: headline, heading: headline, body: z.string().trim().min(3).max(3000),
  buttonLabel: headline.max(60), personalized: z.boolean(),
  path: z.string().trim().min(1).max(1000).transform((value, ctx) => {
    const origin = new URL(SITE_URL).origin;
    const url = URL.canParse(value, origin) ? new URL(value, origin) : null;
    if (!url || url.origin !== origin || url.username || url.password || url.hash ||
      !/^\/(ar|en)(?:\/(?:products(?:\/[a-z0-9-]+)?|faq|search|account))?\/?$/.test(url.pathname)) {
      ctx.addIssue({ code: "custom", message: "Invalid store link" });
      return z.NEVER;
    }
    return url.pathname + url.search;
  }),
});
export const campaignSummarySchema = z.object({
  subscribers: count, configured: z.boolean(), rows: z.array(z.object({
    id: z.uuid(), subject: z.string(), at: z.iso.datetime(), total: count, sent: count, failed: count,
    skipped: count, pending: count, unknown: count,
  })),
});
export type TCampaign = z.infer<typeof campaignSchema>;
export type TCampaignSummary = z.infer<typeof campaignSummarySchema>;
