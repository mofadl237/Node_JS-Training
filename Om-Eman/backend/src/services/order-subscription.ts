import { prisma } from "../config/prisma.js";

export async function subscribeFromOrder(customerId: string, address: string, authenticated: boolean) {
  const email = address.trim().toLowerCase();
  if (authenticated) {
    await prisma.customer.updateMany({ where: { id: customerId, status: "ACTIVE", isGuest: false,
      email: { equals: email, mode: "insensitive" }, emailVerifiedAt: { not: null } }, data: { marketingConsent: true } });
    return;
  }
  await prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`newsletter:${email}`}))`;
    const matches = { equals: email, mode: "insensitive" } as const;
    const account = await tx.customer.findFirst({ where: { email: matches, isGuest: false }, select: { id: true } });
    if (account) return;
    const guest = await tx.customer.findFirst({ where: { isGuest: true, status: "ACTIVE", email: matches }, select: { id: true } });
    const subscriber = guest ? await tx.customer.update({ where: { id: guest.id }, data: { marketingConsent: true }, select: { id: true } })
      : await tx.customer.create({ data: { email, isGuest: true, marketingConsent: true }, select: { id: true } });
    await tx.$executeRaw`INSERT INTO "NewsletterConfirmation" (email, expires, subscriber) VALUES (${email},now(),${subscriber.id})
      ON CONFLICT (email) DO UPDATE SET subscriber=excluded.subscriber`;
  });
}
