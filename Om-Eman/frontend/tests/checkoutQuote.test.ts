import { describe, expect, it } from "vitest";
import {
  checkoutQuoteResultSchema,
  checkoutQuoteSchema,
  guestCheckoutSchema,
} from "@/validation/checkout";
import { toCheckoutPayload } from "@/lib/checkoutForm";

const quote = {
  quoteId: "q".repeat(80),
  quoteExpiresAt: "2026-12-10T20:00:00.000Z",
  currency: "EGP",
  paymentMethod: "ONLINE_TRANSFER" as const,
  configVersion: "cfg-1",
  subtotal: "100.0000",
  eligibleProductSubtotal: "100.0000",
  onlinePaymentProductDiscount: "10.0000",
  couponDiscount: "9.0000",
  discountTotal: "19.0000",
  originalShipping: "50.0000",
  onlinePaymentShippingDiscount: "10.0000",
  freeShippingDiscount: "0.0000",
  shippingDiscountTotal: "10.0000",
  effectiveShipping: "40.0000",
  freeShippingApplied: false,
  freeShippingReason: null,
  taxableSubtotal: "81.0000",
  taxRateSnapshot: "0.140000",
  taxTotal: "11.3400",
  grandTotal: "132.3400",
  totalSavings: "29.0000",
  appliedIncentives: [
    {
      kind: "ONLINE_PRODUCT" as const,
      applied: true,
      reasonCode: "APPLIED",
      discountType: "PERCENTAGE",
      configuredValue: "10.0000",
      appliedAmount: "10.0000",
    },
  ],
};

describe("G7 checkout quote contract", () => {
  it("accepts the strict quote request", () => {
    expect(
      checkoutQuoteSchema.safeParse({
        address: { governorate: "Cairo", city: "Nasr City" },
        items: [{ productPackageId: "pkg-1", quantity: 1 }],
        couponCode: "SAVE10",
        paymentMethod: "ONLINE_TRANSFER",
      }).success,
    ).toBe(true);

    expect(
      checkoutQuoteSchema.safeParse({
        address: { governorate: "Cairo", city: "Nasr City", street: "Street" },
        items: [{ productPackageId: "pkg-1", quantity: 1 }],
        paymentMethod: "COD",
      }).success,
    ).toBe(false);
  });

  it("accepts and rejects the public quote response strictly", () => {
    expect(checkoutQuoteResultSchema.safeParse(quote).success).toBe(true);
    expect(
      checkoutQuoteResultSchema.safeParse({ ...quote, unexpected: true }).success,
    ).toBe(false);
  });

  it("includes quoteId in the final checkout payload", () => {
    const payload = toCheckoutPayload(
      {
        phone: "+201000000000",
        recipientName: "Test Customer",
        address: {
          governorate: "Cairo",
          city: "Nasr City",
          street: "Street 1",
        },
        items: [{ productPackageId: "pkg-1", quantity: 1 }],
        couponCode: "SAVE10",
        paymentMethod: "ONLINE_TRANSFER",
        onlinePaymentChannel: "INSTAPAY",
      },
      "guest-token-12345",
      quote.quoteId,
    );

    expect(payload.quoteId).toBe(quote.quoteId);
    expect(payload.onlinePaymentChannel).toBe("INSTAPAY");
    expect(
      guestCheckoutSchema.safeParse(payload).success,
    ).toBe(true);
  });
});
