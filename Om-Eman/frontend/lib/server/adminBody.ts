import type { NextRequest } from "next/server";

export const ADMIN_BODY_LIMIT_BYTES = 64 * 1024;

export type TAdminBodyResult =
  | { ok: true; body: unknown }
  | { ok: false; status: number; code: string };

const tooLarge = (): TAdminBodyResult => ({
  ok: false,
  status: 413,
  code: "BODY_TOO_LARGE",
});

export const readAdminJsonBody = async (request: NextRequest): Promise<TAdminBodyResult> => {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) return { ok: true, body: undefined };

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > ADMIN_BODY_LIMIT_BYTES) return tooLarge();

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > ADMIN_BODY_LIMIT_BYTES) return tooLarge();

  try {
    const body: unknown = JSON.parse(raw);
    return { ok: true, body };
  } catch {
    return { ok: true, body: undefined };
  }
};
