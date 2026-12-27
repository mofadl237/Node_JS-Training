import { API_BASE_URL } from "@/lib/config";
import { adminErrorResponse } from "@/lib/server/adminResponse";
import { readAdminSessionToken } from "@/lib/server/adminSession";
import { adminInvoiceIdSchema } from "@/validation/adminOrderCommon";

interface IContext { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: IContext): Promise<Response> {
  const parsed = adminInvoiceIdSchema.safeParse((await params).id);
  if (!parsed.success) return adminErrorResponse(400, "VALIDATION_ERROR");
  const token = await readAdminSessionToken();
  if (!token) return adminErrorResponse(401, "TOKEN_MISSING");
  const base = (process.env.API_INTERNAL_URL || API_BASE_URL).replace(/\/+$/, "");
  try {
    const response = await fetch(`${base}/invoices/${parsed.data}/pdf`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/pdf" },
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return adminErrorResponse(response.status, "INVOICE_PDF_UNAVAILABLE");
    if (!response.body || response.headers.get("content-type")?.split(";")[0] !== "application/pdf") {
      return adminErrorResponse(502, "INVALID_RESPONSE");
    }
    const disposition = response.headers.get("content-disposition");
    const name = disposition?.match(/filename="([\w-]+\.pdf)"/i)?.[1] ?? "Om-Eman-invoice.pdf";
    return new Response(response.body, { headers: {
      "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return adminErrorResponse(502, "INVOICE_PDF_UNAVAILABLE");
  }
}
