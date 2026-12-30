import { z } from "zod";
import { API_BASE_URL } from "./config";
import { normalizeArabicDigits } from "./normalizeDigits";

export async function subscribeNewsletter(email: string, code: string | null) {
  const body = { email: z.email().max(254).parse(email),
    ...(code === null ? {} : { code: z.string().regex(/^\d{6}$/).parse(normalizeArabicDigits(code.trim())) }) };
  const res = await fetch(`${API_BASE_URL}/store/auth/newsletter`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Newsletter request failed");
  return z.object({ data: z.object({ subscribed: z.boolean() }) }).parse(await res.json()).data.subscribed;
}
