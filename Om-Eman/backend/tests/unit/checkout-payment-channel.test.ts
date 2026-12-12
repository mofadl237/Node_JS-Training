import { afterEach, describe, expect, it, vi } from "vitest";
import { getOnlinePaymentOptions } from "../../src/config/online-payment.js";
import { resolveCheckoutPaymentInstructions } from "../../src/services/checkout-payment-channel.js";

const setDestinations = (wallet: string, instapay: string) => {
  vi.stubEnv("PAYMENT_VODAFONE_CASH_DESTINATION", wallet);
  vi.stubEnv("PAYMENT_INSTAPAY_DESTINATION", instapay);
  vi.stubEnv("PAYMENT_VODAFONE_CASH_LINK", "");
  vi.stubEnv("PAYMENT_VODAFONE_CASH_QR", "");
  vi.stubEnv("PAYMENT_INSTAPAY_LINK", "");
  vi.stubEnv("PAYMENT_INSTAPAY_QR", "");
};

afterEach(() => vi.unstubAllEnvs());

describe("online transfer instructions", () => {
  it("returns only configured channels and strips invalid optional links", () => {
    setDestinations("", "store@instapay");
    vi.stubEnv("PAYMENT_INSTAPAY_LINK", "http://example.test/transfer");
    vi.stubEnv("PAYMENT_INSTAPAY_QR", "/assets/payments/instapay.png");

    expect(getOnlinePaymentOptions()).toEqual([{
      id: "env-instapay", label: "InstaPay", beneficiary: null,
      channel: "INSTAPAY", destination: "store@instapay", link: null, qr: "/assets/payments/instapay.png",
    }]);
    expect(resolveCheckoutPaymentInstructions({ paymentMethod: "ONLINE_TRANSFER", onlinePaymentChannel: "INSTAPAY" }))
      .toEqual(getOnlinePaymentOptions()[0]);
  });

  it("requires a configured transfer channel without attaching transfer details to COD", () => {
    setDestinations("01000000000", "");
    expect(resolveCheckoutPaymentInstructions({ paymentMethod: "COD" })).toBeUndefined();
    expect(() => resolveCheckoutPaymentInstructions({ paymentMethod: "ONLINE_TRANSFER" })).toThrow("Choose a transfer channel");
    expect(() => resolveCheckoutPaymentInstructions({ paymentMethod: "ONLINE_TRANSFER", onlinePaymentChannel: "INSTAPAY" })).toThrow("Transfer channel is unavailable");
    expect(() => resolveCheckoutPaymentInstructions({ paymentMethod: "COD", onlinePaymentChannel: "VODAFONE_CASH" })).toThrow("COD does not use a transfer channel");
  });

  it("selects the exact saved account and keeps disabled methods out of checkout", () => {
    setDestinations("01000000000", "legacy@instapay");
    const first = { id: "instapay-one", channel: "INSTAPAY", label: "First", destination: "first@instapay", beneficiary: null, link: null, qr: null, enabled: true };
    const second = { ...first, id: "instapay-two", label: "Second", destination: "second@instapay" };
    const wallet = { ...first, id: "wallet-off", channel: "WALLET", label: "Wallet", enabled: false };
    const saved = { methods: [first, second, wallet] };
    expect(resolveCheckoutPaymentInstructions({ paymentMethod: "ONLINE_TRANSFER", onlinePaymentMethodId: second.id }, saved)?.destination).toBe(second.destination);
    expect(() => resolveCheckoutPaymentInstructions({ paymentMethod: "ONLINE_TRANSFER", onlinePaymentChannel: "INSTAPAY" }, saved))
      .toThrow("Choose a specific transfer account");
    expect(() => resolveCheckoutPaymentInstructions({ paymentMethod: "ONLINE_TRANSFER", onlinePaymentMethodId: wallet.id }, saved))
      .toThrow("Transfer channel is unavailable");
    expect(getOnlinePaymentOptions({ methods: [] })).toEqual([]);
  });
});
