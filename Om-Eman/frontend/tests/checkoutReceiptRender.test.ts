import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import type { ICheckoutResult } from "@/interface";
import messages from "@/messages/en.json";
import OrderSuccess from "@/components/ECommerce/Checkout/OrderSuccess";

vi.mock("@/i18n/navigation", () => ({ Link: "a" }));
vi.mock("@/hooks/useProofUpload", () => ({ useProofUpload: () => ({}) }));

const onlineOrder: ICheckoutResult = {
  orderId: "fixture-order",
  orderNumber: "ORD-FIXTURE",
  trackingToken: "z".repeat(43),
  paymentMethod: "ONLINE_TRANSFER",
  paymentId: "fixture-payment",
  paymentInstructions: {
    channel: "INSTAPAY", label: "Sample account", destination: "shop@instapay", link: null, qr: null,
  },
  totals: { subtotal: "150.0000", discountTotal: "15.0000", shippingTotal: "20.0000", taxTotal: "0.0000", grandTotal: "155.0000", currency: "EGP" },
};

const renderReceipt = (placedOrder: ICheckoutResult, savedInSession: boolean) => {
  const tree: ReactNode = createElement(NextIntlClientProvider, {
    locale: "en", messages, timeZone: "Africa/Cairo",
    ["children"]: createElement(OrderSuccess, { placedOrder, savedInSession }),
  });
  return renderToStaticMarkup(tree);
};

describe("placed order payment receipt", () => {
  it("shows account, copy action, final amount and upload in the same view even when browser storage is unavailable", () => {
    const html = renderReceipt(onlineOrder, false);
    expect(html).toContain("shop@instapay");
    expect(html).toContain("Copy</button>");
    expect(html).toContain("155.0000");
    expect(html).toContain('id="payment-proof-file"');
    expect(html).toContain("Keep this page open");
  });

  it("does not show transfer or proof controls for a cash order", () => {
    const html = renderReceipt({ ...onlineOrder, paymentMethod: "COD", paymentInstructions: undefined }, true);
    expect(html).toContain("Cash on delivery");
    expect(html).not.toContain('id="payment-proof-file"');
    expect(html).not.toContain("shop@instapay");
  });

  it("acknowledges the attached proof without asking the customer to upload or transfer again", () => {
    const html = renderReceipt({ ...onlineOrder, paymentStatus: "PROOF_UPLOADED" }, true);
    expect(html).toContain("Payment is pending review.");
    expect(html).not.toContain('id="payment-proof-file"');
    expect(html).not.toContain("shop@instapay");
  });
});
