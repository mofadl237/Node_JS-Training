import { createHmac, randomInt } from "node:crypto";
import { z } from "zod";
import { prisma } from "../../../config/prisma.js";
import { env } from "../../../config/env.js";
import { sendEmail, isEmailConfigured } from "../../../config/email.js";
import { ConflictError, ValidationError } from "../../../shared/errors.js";

export const newsletterSchema = z.strictObject({ email: z.string().trim().email().max(254).toLowerCase(), code: z.string().regex(/^\d{6}$/).optional() });
const hash = (email: string, code: string) => createHmac("sha256", env.JWT_SECRET).update(`newsletter:${email}:${code}`).digest("hex");

export async function newsletter({ email, code }: z.infer<typeof newsletterSchema>) {
  if (!code) {
    if (!isEmailConfigured) throw new ConflictError("Email unavailable", "SMTP_UNAVAILABLE");
    const pin = String(randomInt(100000, 1000000));
    const digest = hash(email, pin);
    const changed = await prisma.$executeRaw`INSERT INTO "NewsletterConfirmation" (email,digest,expires)
      VALUES (${email},${digest},now()+interval '10 minutes') ON CONFLICT (email) DO UPDATE
      SET digest=excluded.digest,expires=excluded.expires,attempts=0 WHERE "NewsletterConfirmation".expires < now()+interval '9 minutes'`;
    if (!changed) return { subscribed: false, reused: true };
    if (!await sendEmail({ to: email, subject: "تأكيد الاشتراك في عروض أم إيمان",
      text: `كود اشتراكك في عروض أم إيمان: ${pin} صالح لمدة ١٠ دقايق. لو مش إنت اللي طلبته تجاهل الرسالة.` })) {
      await prisma.$executeRaw`UPDATE "NewsletterConfirmation" SET expires=now() WHERE email=${email} AND digest=${digest}`;
      throw new ConflictError("Email unavailable", "SMTP_UNAVAILABLE");
    }
    return { subscribed: false };
  }
  const subscribed = await prisma.$transaction(async tx => {
    const [row] = await tx.$queryRaw<{ valid: boolean }[]>`UPDATE "NewsletterConfirmation" SET attempts=attempts+1
      WHERE email=${email} AND digest IS NOT NULL AND expires>now() AND attempts<5 RETURNING digest=${hash(email, code)} AS valid`;
    if (!row?.valid) return false;
    const account = await tx.customer.findFirst({ where: { email: { equals: email, mode: "insensitive" } }, orderBy: { isGuest: "asc" } });
    if (account && account.status !== "ACTIVE") return false;
    const customer = account ? await tx.customer.update({ where: { id: account.id }, data: { marketingConsent: true } })
      : await tx.customer.create({ data: { email, marketingConsent: true, isGuest: true } });
    await tx.$executeRaw`UPDATE "NewsletterConfirmation" SET digest=NULL,expires=now(),subscriber=${customer.id} WHERE email=${email}`;
    return true;
  });
  if (!subscribed) throw new ValidationError("Invalid or expired code", "INVALID_CODE");
  return { subscribed };
}
