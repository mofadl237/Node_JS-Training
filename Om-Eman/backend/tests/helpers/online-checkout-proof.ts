import { vi } from "vitest";

vi.mock("../../src/config/env.js", async (load) => {
  const actual = await load<typeof import("../../src/config/env.js")>();
  return { ...actual, env: { ...actual.env, CLOUDINARY_CLOUD_NAME: "fixture-cloud", CLOUDINARY_API_KEY: "fixture", CLOUDINARY_API_SECRET: "fixture" } };
});

import { checkoutProofFolder } from "../../src/services/checkout-proof.service.js";

export const FIXTURE_METHOD_ID = "env-instapay";
export const FIXTURE_PAYMENT_DESTINATIONS = { methods: [{
  id: FIXTURE_METHOD_ID, channel: "INSTAPAY", label: "Fixture", destination: "fixture@instapay",
  beneficiary: null, link: null, qr: null, enabled: true,
}] };

export const mockOnlineCheckoutUploads = () => {
  vi.stubEnv("PAYMENT_INSTAPAY_DESTINATION", "fixture@instapay");
  vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(null, {
    status: 200, headers: { "content-type": "image/png", "content-length": "700" },
  })));
};

export const fixtureProofUrl = (quoteId: string): string =>
  `https://res.cloudinary.com/fixture-cloud/image/upload/v1/${checkoutProofFolder(quoteId)}/fixture.png`;
