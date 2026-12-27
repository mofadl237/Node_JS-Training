import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";
import { env } from "../../config/env.js";
import { invoicePaymentText, type IInvoiceSnapshot } from "./snapshot.js";
import { giftQr, giftUrl, includesBundle } from "../order-gift.js";
import { registerFonts, textAt, wrapProduct } from "./text.js";

const LOGO = fileURLToPath(new URL("../../../data/invoice-logo.jpg", import.meta.url));
const PRIMARY = "#3f6b3a";
const GOLD = "#c9822b";
const PAPER = "#f6f3e8";
const roles = { OWNER: "المالك", ADMIN: "المدير", STAFF: "الموظف" };
const strong = { bold: true, color: PRIMARY };
const onDark = { bold: true, color: "#ffffff" };

function header(doc: PDFKit.PDFDocument, invoice: IInvoiceSnapshot, page: number) {
  doc.addPage();
  doc.roundedRect(36, 18, 523, 5, 2).fill(PRIMARY);
  doc.roundedRect(36, 18, 122, 5, 2).fill(GOLD);
  doc.image(LOGO, 472, 27, { width: 86 });
  textAt(doc, "عطارة أم إيمان", 222, 38, 235, { ...strong, size: 24 });
  textAt(doc, invoice.sellerName, 222, 77, 235, { size: 13 });
  textAt(doc, "فاتورة مبيعات", 37, 30, 170, { ...strong, left: true, size: 17 });
  textAt(doc, invoice.invoiceNumber, 37, 62, 175, { left: true, bold: true });
  textAt(doc, invoice.issuedAt.toLocaleDateString("en-GB", { timeZone: "Africa/Cairo" }), 37, 83, 175, { left: true });
  doc.roundedRect(36, 126, 523, 108, 10).fill(PAPER);
  textAt(doc, "اسم العميل", 305, 136, 238, strong);
  textAt(doc, invoice.customerName, 305, 155, 238, { size: 13, bold: true });
  textAt(doc, "رقم الموبايل", 305, 183, 238, strong);
  textAt(doc, invoice.customerPhone, 305, 201, 238, { size: 13 });
  textAt(doc, "رقم الطلب", 52, 136, 220, strong);
  textAt(doc, invoice.order.orderNumber, 52, 155, 220, { size: 12 });
  textAt(doc, invoice.approverRole ? `اعتمد الطلب · ${roles[invoice.approverRole]}` : "اعتمد الطلب", 52, 183, 220, strong);
  textAt(doc, invoice.approverName || "غير مسجّل", 52, 201, 220, { size: 13, bold: true });
  doc.rect(36, 783, 523, 1).fill(GOLD);
  textAt(doc, "شكرًا لاختياركم عطارة أم إيمان", 192, 796, 365, strong);
  textAt(doc, `Om Eman   /   ${page}`, 36, 796, 145, { left: true, size: 10 });
}

function tableHeader(doc: PDFKit.PDFDocument) {
  doc.roundedRect(36, 252, 523, 33, 6).fill(PRIMARY);
  textAt(doc, "المنتج والعبوة", 309, 259, 234, onDark);
  textAt(doc, "الكمية", 241, 259, 55, onDark);
  textAt(doc, "سعر الوحدة", 143, 259, 85, onDark);
  textAt(doc, "الإجمالي", 45, 259, 85, onDark);
  return 292;
}

function draw(doc: PDFKit.PDFDocument, invoice: IInvoiceSnapshot, qr: Buffer) {
  registerFonts(doc);
  let page = 1;
  header(doc, invoice, page);
  let top = tableHeader(doc);
  for (const [index, line] of invoice.lines.entries()) {
    const labels = wrapProduct(doc, line.descriptionAr, 234);
    for (let offset = 0; offset < labels.length; offset += 22) {
      const part = labels.slice(offset, offset + 22);
      const height = part.length * 20 + 15;
      if (top + height > 760) { header(doc, invoice, ++page); top = tableHeader(doc); }
      if (index % 2) doc.rect(36, top, 523, height).fill(PAPER);
      part.forEach((label, row) => textAt(doc, label, 309, top + 6 + 20 * row, 234));
      if (!offset) {
        textAt(doc, line.quantity.toString(), 241, top + 7, 55);
        textAt(doc, line.unitPrice.toString(), 143, top + 7, 85);
        textAt(doc, line.lineTotal.toString(), 45, top + 7, 85, { bold: true });
      }
      top += height;
    }
  }
  if (top + 289 > 777) { header(doc, invoice, ++page); top = 250; }
  top += 12;
  doc.rect(36, top, 523, 1).fill(GOLD);
  for (const [label, value] of [["المنتجات", invoice.subtotal], ["الخصم", invoice.discountTotal], ["الشحن", invoice.shippingTotal]] as const) {
    textAt(doc, label, 316, top + 6, 227);
    textAt(doc, value.toString(), 45, top + 6, 185);
    top += 25;
  }
  doc.roundedRect(36, top + 5, 523, 40, 7).fill(PRIMARY);
  textAt(doc, "الإجمالي النهائي", 300, top + 12, 243, { ...onDark, size: 15 });
  textAt(doc, `${invoice.grandTotal.toString()} ${env.DEFAULT_CURRENCY}`, 51, top + 12, 230, { ...onDark, size: 15, left: true });
  textAt(doc, invoicePaymentText(invoice), 36, top + 51, 523, strong);
  const url = giftUrl(invoice.order.giftCode);
  const box = top + 83;
  doc.roundedRect(36, box, 523, 112, 10).fill(PAPER);
  doc.image(qr, 46, box + 6, { width: 100, height: 100 });
  const hasBundle = includesBundle(invoice.order.items);
  const first = invoice.customerName.trim().split(/\s+/)[0];
  textAt(doc, first ? `نوّرت عيلتنا يا ${first}` : "نوّرت عيلة أم إيمان", 156, box + 5, 385, { ...strong, size: 16 });
  const invitation = hasBundle ? "دي كلمة ليك من أم إيمان ومعاها هدية الباقة لشهر كامل"
    : "دي كلمة ليك من أم إيمان · شوف تفاصيل طلبك وقولّي رأيك";
  textAt(doc, invitation, 156, box + 34, 385, { size: 12 });
  doc.roundedRect(284, box + 64, 257, 36, 18).fill(GOLD);
  doc.roundedRect(284, box + 61, 257, 36, 18).fill(PRIMARY);
  textAt(doc, hasBundle ? "افتح رسالتك وهدية الباقة" : "اضغط هنا وافتح رسالتك", 316, box + 68, 204, { ...onDark, size: 13 });
  doc.moveTo(312, box + 79).lineTo(297, box + 79).moveTo(303, box + 73).lineTo(297, box + 79)
    .lineTo(303, box + 85).lineWidth(2).stroke("#ffffff");
  textAt(doc, "أو امسح الكود", 153, box + 70, 105, strong);
  doc.link(284, box + 61, 257, 39, url);
  doc.link(46, box + 6, 100, 100, url);
}

export async function renderInvoicePdf(invoice: IInvoiceSnapshot): Promise<Buffer> {
  const qr = await giftQr(invoice.order.giftCode);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", autoFirstPage: false, margin: 0,
      info: { Title: invoice.invoiceNumber, Author: invoice.sellerName } });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    draw(doc, invoice, qr);
    doc.end();
  });
}
