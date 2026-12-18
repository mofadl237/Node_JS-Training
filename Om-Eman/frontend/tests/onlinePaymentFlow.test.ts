import { describe, expect, it } from "vitest";
import { toCheckoutPayload } from "@/lib/checkoutForm";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";
import { checkoutFormSchema, checkoutResultSchema } from "@/validation/checkout";
import { orderReceiptSchema } from "@/validation/orderReceipt";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";
import { adminReadTarget } from "@/lib/server/admin/proxyTargets";

const checkout = {
  phone: "01000000000",
  recipientName: "Example customer",
  address: { governorate: "Cairo", city: "Cairo", street: "Test street" },
  items: [{ productPackageId: "sample-package", quantity: 1 }],
};

describe("online payment checkout and receipt", () => {
  it("requires a channel for online checkout and leaves it out of cash requests", () => {
    expect(checkoutFormSchema.safeParse({ ...checkout, paymentMethod: "ONLINE_TRANSFER" }).success).toBe(false);
    expect(toCheckoutPayload({ ...checkout, paymentMethod: "ONLINE_TRANSFER", onlinePaymentChannel: "VODAFONE_CASH" }))
      .toHaveProperty("onlinePaymentChannel", "VODAFONE_CASH");
    expect(toCheckoutPayload({ ...checkout, paymentMethod: "ONLINE_TRANSFER", onlinePaymentMethodId: "bank-account-1" }))
      .toHaveProperty("onlinePaymentMethodId", "bank-account-1");
    expect(toCheckoutPayload({ ...checkout, paymentMethod: "COD", onlinePaymentChannel: "INSTAPAY" }))
      .not.toHaveProperty("onlinePaymentChannel");
  });

  it("preserves the server-selected account and discounted total when saving the receipt", () => {
    const result = checkoutResultSchema.parse({
      orderId: "order-test", orderNumber: "ORD-1000", trackingToken: "z".repeat(43),
      paymentMethod: "ONLINE_TRANSFER", paymentId: "payment-test",
      paymentInstructions: { channel: "INSTAPAY", destination: "store@instapay", link: "https://example.test/transfer", qr: null },
      totals: { subtotal: "150.0000", discountTotal: "15.0000", shippingTotal: "20.0000", taxTotal: "0.0000", grandTotal: "155.0000", currency: "EGP" },
    });
    const receipt = orderReceiptSchema.parse({ ...result, storedAt: "2026-12-12T00:00:00Z" });
    expect(receipt.paymentInstructions?.destination).toBe("store@instapay");
    expect(receipt.totals.grandTotal).toBe("155.0000");
  });
});

describe("dashboard payment actions", () => {
  it("accepts managed accounts and QR uploads through the existing routes", () => {
    const key = ["merchant-settings", "ONLINE_PAYMENT_DESTINATIONS"];
    const account = {
      id: "bank-test-1", channel: "BANK_TRANSFER", label: "Test bank", destination: "EG0000001234",
      beneficiary: "Test shop", enabled: true, link: null, qr: "/assets/payments/test.png",
    };
    expect(resolveAdminProxyTarget("PUT", key, new URLSearchParams(), { value: { methods: [account] } })).toMatchObject({ ok: true });
    expect(resolveAdminProxyTarget("PUT", key, new URLSearchParams(), { value: { methods: [account, account] } })).toMatchObject({ ok: false });
    expect(resolveAdminProxyTarget("POST", ["uploads", "sign"], new URLSearchParams(), { kind: "payment-qr" })).toMatchObject({ ok: true });
  });

  it("encodes a prefilled message and never creates a WhatsApp action without a phone", () => {
    const message = "أهلًا من أم إيمان\nطلبك ORD-1000";
    const href = buildCustomerWhatsAppUrl("01000000000", message);
    expect(href).toBeDefined();
    if (!href) throw new Error("WhatsApp link missing");
    expect(new URL(href).pathname).toBe("/201000000000");
    expect(new URL(href).searchParams.get("text")).toBe(message);
    expect(buildCustomerWhatsAppUrl(null, message)).toBeUndefined();
  });

  it("allows summary reads only and validates money as exact strings", () => {
    const route = ["admin-views", "payments", "summary"];
    expect(resolveAdminProxyTarget("GET", route, new URLSearchParams())).toMatchObject({ ok: true });
    expect(resolveAdminProxyTarget("POST", route, new URLSearchParams())).toMatchObject({ ok: false });
    const schema = adminReadTarget("/admin-views/payments/summary")?.schema;
    const summary = { cod: "17.0000", online: "22.0000", bank: "2.0000", instapay: "15.0000", wallets: "5.0000", unclassified: "0", currency: "EGP",
      total: "39", shipping: "5", tax: "0", sales: "34", cost: "14", profit: "20", partner: "3", owner: "17",
      outstanding: "0", incomplete: 0, receiptCount: 0, receipts: [], products: [], pending: [] };
    expect(resolveAdminProxyTarget("GET", route, new URLSearchParams("from=2026-02-01&to=2026-01-01")).ok).toBe(false);
    expect(resolveAdminProxyTarget("GET", route, new URLSearchParams("from=2026-02-01&to=2026-02-01")).ok).toBe(true);
    expect(schema?.safeParse(summary).success).toBe(true);
    expect(schema?.safeParse({ ...summary, cod: 17 }).success).toBe(false);
  });
});
