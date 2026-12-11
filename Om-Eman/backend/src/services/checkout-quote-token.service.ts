import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";
import { ConflictError } from "../shared/errors.js";
import type { TCheckoutPaymentMethod } from "./checkout-contracts.js";

const TOKEN_VERSION = 1;
const TOKEN_DOMAIN = "day13a-checkout-quote-v1";
export const CHECKOUT_QUOTE_TTL_MS = 15 * 60 * 1000;

export interface ICheckoutQuoteTokenPayload {
  v: typeof TOKEN_VERSION;
  jti: string;
  iat: number;
  exp: number;
  pm: TCheckoutPaymentMethod;
  ih: string;
  rh: string;
}

export interface ICreateCheckoutQuoteTokenParams {
  paymentMethod: TCheckoutPaymentMethod;
  inputHash: string;
  resultHash: string;
  expiresAt: Date;
  now?: Date;
}

function signingKey(): Buffer {
  return createHmac("sha256", env.JWT_SECRET).update(TOKEN_DOMAIN).digest();
}

function toBase64Url(value: Buffer | string): string {
  return Buffer.from(value).toString("base64url");
}

function sign(encodedPayload: string): string {
  return createHmac("sha256", signingKey())
    .update(encodedPayload)
    .digest("base64url");
}

function isHash(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

function parsePayload(value: unknown): ICheckoutQuoteTokenPayload {
  if (typeof value !== "object" || value === null) {
    throw new ConflictError("Quote is invalid", "QUOTE_INVALID");
  }
  const payload = value as Record<string, unknown>;
  if (
    payload.v !== TOKEN_VERSION ||
    typeof payload.jti !== "string" ||
    payload.jti.length === 0 ||
    typeof payload.iat !== "number" ||
    !Number.isFinite(payload.iat) ||
    typeof payload.exp !== "number" ||
    !Number.isFinite(payload.exp) ||
    (payload.pm !== "COD" && payload.pm !== "ONLINE_TRANSFER") ||
    !isHash(payload.ih) ||
    !isHash(payload.rh)
  ) {
    throw new ConflictError("Quote is invalid", "QUOTE_INVALID");
  }
  return {
    v: TOKEN_VERSION,
    jti: payload.jti,
    iat: payload.iat,
    exp: payload.exp,
    pm: payload.pm,
    ih: payload.ih,
    rh: payload.rh,
  };
}

export function createCheckoutQuoteToken(
  params: ICreateCheckoutQuoteTokenParams,
): string {
  const now = params.now ?? new Date();
  if (
    !Number.isFinite(params.expiresAt.getTime()) ||
    params.expiresAt.getTime() <= now.getTime()
  ) {
    throw new ConflictError("Quote expiry is invalid", "QUOTE_INVALID");
  }
  const payload: ICheckoutQuoteTokenPayload = {
    v: TOKEN_VERSION,
    jti: randomBytes(16).toString("hex"),
    iat: now.getTime(),
    exp: params.expiresAt.getTime(),
    pm: params.paymentMethod,
    ih: params.inputHash,
    rh: params.resultHash,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  return `${encoded}.${sign(encoded)}`;
}

export function verifyCheckoutQuoteToken(
  token: string,
  now = new Date(),
): ICheckoutQuoteTokenPayload {
  const [encoded, signature, ...rest] = token.split(".");
  if (!encoded || !signature || rest.length > 0) {
    throw new ConflictError("Quote is invalid", "QUOTE_INVALID");
  }

  const expected = Buffer.from(sign(encoded));
  const actual = Buffer.from(signature);
  if (
    expected.length !== actual.length ||
    !timingSafeEqual(expected, actual)
  ) {
    throw new ConflictError("Quote is invalid", "QUOTE_INVALID");
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    throw new ConflictError("Quote is invalid", "QUOTE_INVALID");
  }
  const payload = parsePayload(decoded);

  if (payload.exp <= now.getTime()) {
    throw new ConflictError("Quote has expired", "QUOTE_EXPIRED");
  }
  return payload;
}
