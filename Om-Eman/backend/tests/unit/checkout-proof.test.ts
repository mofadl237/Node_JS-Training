import { afterEach, describe, expect, it, vi } from "vitest";
import { FIXTURE_METHOD_ID, fixtureProofUrl, mockOnlineCheckoutUploads } from "../helpers/online-checkout-proof.js";
import { checkoutProofFolder, isCheckoutProofUrl, verifyCheckoutProof } from "../../src/services/checkout-proof.service.js";
import { createGuestOrder } from "../../src/services/guest-checkout.service.js";

const transaction = vi.hoisted(() => vi.fn());
vi.mock("../../src/config/prisma.js", () => ({ prisma: { $transaction: transaction } }));

const order = {
  paymentMethod: "ONLINE_TRANSFER" as const, onlinePaymentMethodId: FIXTURE_METHOD_ID,
  phone: "01000000000", recipientName: "Fixture customer",
  address: { governorate: "Cairo", city: "Cairo", street: "Test street" },
  items: [{ productPackageId: "fixture-package", quantity: 1 }],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  transaction.mockClear();
});

describe("pre-checkout transfer proof", () => {
  it("rejects an online order without proof before starting any database transaction", async () => {
    await expect(createGuestOrder(order)).rejects.toMatchObject({ code: "CHECKOUT_PROOF_REQUIRED" });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("does not require proof or call Cloudinary for cash on delivery", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(verifyCheckoutProof({ ...order, paymentMethod: "COD" })).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("accepts only a real image response from the folder signed for this quote", async () => {
    mockOnlineCheckoutUploads();
    const quoteId = "fixture-quote";
    await expect(verifyCheckoutProof({ ...order, quoteId, proofImageUrl: fixtureProofUrl(quoteId) })).resolves.toBe(checkoutProofFolder(quoteId));
    await expect(verifyCheckoutProof({ ...order, quoteId, proofImageUrl: fixtureProofUrl("other-quote") })).rejects.toMatchObject({ code: "CHECKOUT_PROOF_INVALID" });
    expect(isCheckoutProofUrl(`${fixtureProofUrl(quoteId)}?x=1`, "fixture-cloud", checkoutProofFolder(quoteId))).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
    await expect(verifyCheckoutProof({ ...order, quoteId, proofImageUrl: fixtureProofUrl(quoteId) })).rejects.toMatchObject({ code: "CHECKOUT_PROOF_INVALID" });
  });
});
