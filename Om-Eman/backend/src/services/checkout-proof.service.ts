import { createHmac } from "node:crypto";
import { env } from "../config/env.js";
import { BadRequestError, ConflictError } from "../shared/errors.js";
import type { IGuestCheckoutInput } from "./checkout-contracts.js";
import type { ITransactionClient } from "./document-number.service.js";

const MAX_PROOF_BYTES = 5 * 1024 * 1024;
const PROOF_FILENAME = /^[\w-]{1,128}\.(?:jpe?g|png|webp)$/i;
const PROOF_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export const checkoutProofFolder = (quoteId: string): string =>
  `om-eman/proofs/${createHmac("sha256", env.JWT_SECRET).update("checkout-proof:").update(quoteId).digest("hex")}`;

const invalidProof = () => new BadRequestError("The checkout payment proof is invalid", "CHECKOUT_PROOF_INVALID");

export function isCheckoutProofUrl(raw: string, cloud: string, folder: string): boolean {
  const prefix = `https://res.cloudinary.com/${cloud}/image/upload/`;
  if (!/^[\w-]+$/.test(cloud) || raw.length > 500 || !raw.startsWith(prefix)) return false;
  const path = raw.slice(prefix.length).replace(/^v\d+\//, "");
  return path.startsWith(`${folder}/`) && PROOF_FILENAME.test(path.slice(folder.length + 1));
}

export async function verifyCheckoutProof(input: IGuestCheckoutInput): Promise<string | null> {
  if (input.paymentMethod !== "ONLINE_TRANSFER") {
    if (input.proofImageUrl) throw invalidProof();
    return null;
  }
  if (!input.quoteId || !input.proofImageUrl) {
    throw new BadRequestError("Upload the transfer proof before placing your order", "CHECKOUT_PROOF_REQUIRED");
  }
  if (!input.onlinePaymentMethodId) {
    throw new BadRequestError("Choose a transfer account before uploading payment proof", "PAYMENT_CHANNEL_REQUIRED");
  }
  const folder = checkoutProofFolder(input.quoteId);
  if (!isCheckoutProofUrl(input.proofImageUrl, env.CLOUDINARY_CLOUD_NAME, folder)) throw invalidProof();
  const response = await fetch(input.proofImageUrl, {
    method: "HEAD", redirect: "error", signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  const size = Number(response?.headers.get("content-length"));
  const type = response?.headers.get("content-type")?.split(";")[0] ?? "";
  if (!response?.ok || !PROOF_TYPES.has(type) || !Number.isSafeInteger(size) || size <= 0 || size > MAX_PROOF_BYTES) {
    throw invalidProof();
  }
  return folder;
}

export async function claimCheckoutProof(tx: ITransactionClient, folder: string): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${folder}))`;
  const claimed = await tx.payment.findFirst({ where: { proofImageUrl: { contains: `/${folder}/` } }, select: { id: true } });
  if (claimed) throw new ConflictError("This payment proof already belongs to an order", "CHECKOUT_PROOF_USED");
}
