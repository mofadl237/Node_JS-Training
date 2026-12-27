import { z } from "zod";
import { env } from "../../config/env.js";

const headline = z.string().trim().min(2).max(120).regex(/^[^\r\n]+$/);
const path = z.string().trim().min(1).max(1000).transform((value, ctx) => {
  const origin = new URL(env.FRONTEND_URL).origin;
  const url = URL.canParse(value, origin) ? new URL(value, origin) : null;
  if (!url || url.origin !== origin || url.username || url.password || url.hash ||
    !/^\/(ar|en)(?:\/(?:products(?:\/[a-z0-9-]+)?|faq|search|account))?\/?$/.test(url.pathname)) {
    ctx.addIssue({ code: "custom", message: "Choose a public store link" });
    return z.NEVER;
  }
  return url.pathname + url.search;
});

export const campaignSchema = z.strictObject({
  id: z.uuid(), subject: headline, heading: headline, body: z.string().trim().min(3).max(3000),
  buttonLabel: headline.max(60), path, personalized: z.boolean(),
});
export type ICampaign = z.infer<typeof campaignSchema>;
