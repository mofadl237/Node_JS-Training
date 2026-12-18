import { Prisma } from "@prisma/client";
import { isOnlineIncentiveItemEligible, type IOnlineIncentiveItem } from "./online-payment-incentives.service.js";
import type { IOnlineIncentiveEligibility } from "./online-payment-incentives-config.service.js";

const zero = new Prisma.Decimal(0);

// Round cumulative shares so even a split across many lines reconciles to the order total.
function allocate(total: Prisma.Decimal, weights: readonly Prisma.Decimal[]) {
  const basis = weights.reduce((sum, value) => sum.add(value), zero);
  let cumulative = zero;
  let previous = zero;
  return weights.map((weight) => {
    if (weight.isZero() || basis.isZero()) return zero;
    cumulative = cumulative.add(weight);
    const next = cumulative.equals(basis) ? total : total.mul(cumulative).div(basis);
    const rounded = next.toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
    const share = rounded.minus(previous);
    previous = rounded;
    return share;
  });
}

export function netSalesByItem(
  items: readonly IOnlineIncentiveItem[],
  eligibility: IOnlineIncentiveEligibility | null,
  onlineDiscount: Prisma.Decimal,
  afterCoupon: Prisma.Decimal,
) {
  const eligible = items.map((item) => isOnlineIncentiveItemEligible(item, eligibility) ? item.lineTotal : zero);
  const discounts = allocate(onlineDiscount, eligible);
  const remaining = items.map((item, index) => Prisma.Decimal.max(0, item.lineTotal.minus(discounts[index] ?? zero)));
  return allocate(afterCoupon, remaining);
}
