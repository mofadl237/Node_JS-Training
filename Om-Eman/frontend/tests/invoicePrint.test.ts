import { renderToReadableStream } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IEmployee, IInvoiceView, TEmployeeRole } from "@/interface";
import type { TLocale } from "@/lib/locale";
import InvoicePrintSection from "@/components/Dashboard/Orders/Invoice/Print/InvoicePrintSection";

const { getAdminOrder, requireEmployee } = vi.hoisted(() => ({
  getAdminOrder: vi.fn<(id: string) => Promise<{ ok: true; data: { invoice: IInvoiceView | null } }>>(),
  requireEmployee: vi.fn<() => Promise<IEmployee>>(),
}));

vi.mock("@/lib/server/adminOrderQueries", () => ({ getAdminOrder }));
vi.mock("@/lib/server/requireEmployee", () => ({ requireEmployee }));
vi.mock("@/i18n/navigation", () => ({ Link: "a" }));
vi.mock("next-intl/server", async () => {
  const { createTranslator } = await import("next-intl");
  const { default: ar } = await import("@/messages/ar.json");
  const { default: en } = await import("@/messages/en.json");
  return {
    setRequestLocale: vi.fn(),
    getTranslations: ({ locale, namespace }: { locale: TLocale; namespace?: "dashboard.orders" | "dashboard.orders.invoice.print" }) =>
      createTranslator({ locale, namespace, messages: locale === "ar" ? ar : en, timeZone: "Africa/Cairo" }),
  };
});

const now = "2026-12-12T10:00:00Z";
const invoice: IInvoiceView = {
  id: "invoice-0001", invoiceNumber: "INV-001", status: "ISSUED", issuedAt: now,
  sellerName: "Example business", sellerTaxNumber: "TAX-ID",
  customerName: "Sample customer", customerPhone: "0000", customerEmail: null,
  subtotal: "100.0000", discountTotal: "10.00", shippingTotal: "15.00", taxTotal: "11.25",
  grandTotal: "116.2500", taxRateSnapshot: "0.125", notes: null, voidedAt: null, voidReason: null,
  pdfUrl: null, pdfGeneratedAt: null, createdAt: now, updatedAt: now,
  lines: [{
    id: "line-0001", descriptionAr: "منتج للاختبار", descriptionEn: "Sample item", sku: "SKU-001",
    quantity: "1", unitPrice: "100.0000", discountAmount: "10.00", taxRate: "0.125",
    taxAmount: "11.25", lineTotal: "101.2500",
  }],
};

const employee = (role: TEmployeeRole): IEmployee => ({
  id: "employee-test", fullName: "Test employee", phone: null, email: "employee@example.test", role,
});

const render = async (locale: TLocale, invoiceId = invoice.id) => {
  const tree = await InvoicePrintSection({ params: Promise.resolve({ locale, id: "order-0001", invoiceId }) });
  const stream = await renderToReadableStream(tree);
  return new Response(stream).text();
};

beforeEach(() => {
  vi.resetAllMocks();
  requireEmployee.mockResolvedValue(employee("OWNER"));
  getAdminOrder.mockResolvedValue({ ok: true, data: { invoice } });
});

describe("G4 print preview", () => {
  it("renders the requested invoice in English using the recorded amounts and a real table header", async () => {
    const html = await render("en");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("<thead>");
    expect(html).toContain("Sample item");
    expect(html).toContain("Example business");
    expect(html).toContain("Sample customer");
    expect(html).toContain("116.2500");
    expect(html).toContain("Print invoice");
    expect(html).not.toContain("VOID — canceled invoice");
  });

  it("uses Arabic RTL and includes the VOID mark in the table header for subsequent pages", async () => {
    requireEmployee.mockResolvedValue(employee("ADMIN"));
    getAdminOrder.mockResolvedValue({ ok: true, data: { invoice: { ...invoice, status: "VOID", voidedAt: now } } });
    const html = await render("ar");
    expect(html).toContain('<main');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("منتج للاختبار");
    expect(html).toContain("طباعة الفاتورة");
    expect(html).toMatch(/<thead>.*فاتورة ملغاة.*<\/thead>/);
  });

  it("does not render a replacement invoice when an obsolete print link is opened", async () => {
    const html = await render("en", "invoice-0002");
    expect(html).toContain("This invoice is no longer available for printing");
    expect(html).not.toContain("INV-001");
    expect(html).not.toContain("Sample customer");
    expect(html).not.toContain("Print invoice");
  });

  it("rejects STAFF and malformed identifiers before reading an invoice", async () => {
    requireEmployee.mockResolvedValue(employee("STAFF"));
    expect(await render("en")).toContain("Could not open the invoice for printing");
    requireEmployee.mockResolvedValue(employee("ADMIN"));
    expect(await render("en", "bad")).toContain("This invoice is no longer available for printing");
    expect(getAdminOrder).not.toHaveBeenCalled();
  });
});
