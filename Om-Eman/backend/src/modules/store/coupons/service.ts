import { Prisma } from "@prisma/client";
import { prisma } from "../../../config/prisma.js";
import { resolveCoupon } from "../../../services/coupon.service.js";
import type { ITransactionClient } from "../../../services/document-number.service.js";
import type { IValidateCouponInput, IValidateCouponResponse } from "./validation.js";
import { loadCheckoutPackages, prepareCheckoutItems } from "../../../services/checkout-items.service.js";
import { computeCheckoutTotals } from "../../../services/checkout-totals.service.js";

// Public coupon preview (B8): validates a code against a proposed cart and
// returns the discount WITHOUT writing anything (no redemption, no usage
// counter). Resolution goes through the same shared service checkout uses, so
// a coupon the preview accepts is a coupon checkout accepts.
//
// A guest preview passes an empty customer id: customer-specific coupons are
// rejected for guests, exactly like checkout would after finding/creating the
// customer.

export class StoreCouponsService {
  async validate(
    input: IValidateCouponInput,
    customerId: string,
  ): Promise<IValidateCouponResponse> {
    if (input.address) {
      const packages = await loadCheckoutPackages(prisma, input.items);
      const { preparedItems, subtotal } = prepareCheckoutItems(input.items, packages);
      const totals = await computeCheckoutTotals(prisma, {
        couponCode: input.couponCode, customerId, subtotal, items: preparedItems,
        paymentMethod: input.paymentMethod ?? "COD", address: { ...input.address, street: "" },
      });
      return {
        valid: Boolean(totals.coupon), couponCode: input.couponCode,
        discountType: totals.coupon?.discountType ?? "FIXED", discount: totals.couponDiscount.toFixed(4),
        subtotal: subtotal.toFixed(4), discountedSubtotal: totals.taxableSubtotal.toFixed(4),
        shippingDiscount: totals.shippingCouponDiscount.toFixed(4), effectiveShipping: totals.effectiveShipping.toFixed(4),
        shippingCouponSkipped: totals.shippingCouponSkipped,
      };
    }
    const packageIds = input.items.map((item) => item.productPackageId);
    const packages = await prisma.productPackage.findMany({
      where: { id: { in: packageIds } },
      select: { id: true, sellingPrice: true, isActive: true, isPublished: true },
    });

    // Only sellable packages contribute to the subtotal, mirroring checkout.
    const pricesById = new Map(
      packages
        .filter((pkg) => pkg.isActive && pkg.isPublished)
        .map((pkg) => [pkg.id, pkg.sellingPrice]),
    );

    let subtotal = new Prisma.Decimal(0);
    for (const item of input.items) {
      const price = pricesById.get(item.productPackageId);
      if (price) {
        subtotal = subtotal.add(
          price.mul(new Prisma.Decimal(item.quantity.toFixed(4))),
        );
      }
    }

    const resolved = await resolveCoupon(
      prisma as ITransactionClient,
      input.couponCode,
      customerId,
      subtotal,
    );

    return {
      valid: resolved !== null,
      couponCode: input.couponCode,
      discountType: resolved?.discountType ?? "FIXED",
      discount: resolved ? resolved.discount.toString() : "0.0000",
      subtotal: subtotal.toString(),
      discountedSubtotal: resolved
        ? resolved.discountedSubtotal.toString()
        : subtotal.toString(),
    };
  }
}
