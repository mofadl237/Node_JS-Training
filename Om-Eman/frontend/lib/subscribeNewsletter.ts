import { z } from "zod";
import { API_BASE_URL } from "./config";
import { normalizeArabicDigits } from "./normalizeDigits";

const resultSchema = z.object({ success: z.literal(true), data: z.object({
  subscribed: z.boolean(), reused: z.boolean().optional(),
}) });
type TResult = "success" | "pin" | "reused" | "invalidEmail" | "wrongCode" | "unavailable" | "tooMany" | "error";

export async function subscribeNewsletter(email: string, code: string | null): Promise<TResult> {
  const address = z.string().trim().email().max(254).toLowerCase().safeParse(email);
  if (!address.success) return "invalidEmail";
  const pin = code === null ? undefined : normalizeArabicDigits(code.trim());
  if (pin !== undefined && !/^\d{6}$/.test(pin)) return "wrongCode";
  try {
    const res = await fetch(`${API_BASE_URL.replace(/\/+$/, "")}/store/auth/newsletter`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address.data, code: pin }),
    });
    if (res.status === 429) return "tooMany";
    const payload: unknown = await res.json();
    if (!res.ok) {
      const reason = z.object({ code: z.string() }).safeParse(payload).data?.code;
      if (reason === "SMTP_UNAVAILABLE") return "unavailable";
      if (reason === "INVALID_CODE") return "wrongCode";
      return "error";
    }
    const { data } = resultSchema.parse(payload);
    return data.subscribed ? "success" : data.reused ? "reused" : "pin";
  } catch { return "error"; }
}
