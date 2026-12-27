import type { ITransactionClient } from "./document-number.service.js";

export const FAMILY_COUPON = "oe-family-coupon";
export const FAMILY_PROMOTION = "oe-family-reward";
export const isFamilyCode = (value?: string): boolean => Boolean(value?.toUpperCase().startsWith("OE5-"));

export async function familyReward(tx: ITransactionClient, customerId: string, sourceOrderId?: string) {
  if (!customerId) return null;
  const latest = await tx.order.findFirst({
    where: { customerId, status: { not: "CANCELED" }, customer: {
      isGuest: false, emailVerifiedAt: { not: null }, status: "ACTIVE",
      promotionRedemptions: { none: { promotionId: FAMILY_PROMOTION } },
    } },
    orderBy: [{ placedAt: "desc" }, { id: "desc" }],
    select: { id: true, status: true, placedAt: true, customer: { select: { firstName: true } },
      addressSnapshot: { select: { recipientName: true } } },
  });
  if (!latest || latest.status !== "DELIVERED" || (sourceOrderId && latest.id !== sourceOrderId)) return null;
  const now = new Date();
  const offer = await tx.coupon.findFirst({
    where: {
      id: FAMILY_COUPON, isActive: true, promotionId: FAMILY_PROMOTION, customerId: null,
      usageLimit: null, perCustomerLimit: 1,
      AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gt: now } }] }],
      promotion: { isActive: true, discountType: "PERCENTAGE", value: 5, usageLimitPerCustomer: 1,
        usageLimitTotal: null, minOrderValue: null, maxDiscountAmount: null, startsAt: { lte: now },
        OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
    }, select: { id: true },
  });
  if (!offer) return null;
  const name = (latest.addressSnapshot?.recipientName || latest.customer.firstName || "").trim()
    .split(/\s+/)[0]?.replace(/[^\p{L}]/gu, "").slice(0, 14).toUpperCase() || "EMAN";
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", day: "2-digit" }).format(latest.placedAt);
  return `OE5-${name}-${day}-${latest.id.slice(-8).toUpperCase()}`;
}
