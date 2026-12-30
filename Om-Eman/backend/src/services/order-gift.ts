import QRCode from "qrcode";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { NotFoundError } from "../shared/errors.js";
import { familyReward } from "./family-reward.js";

export const giftUrl = (code: string) => `${env.FRONTEND_URL}/ar/gift#${code}`;
export const giftQr = (code: string) => QRCode.toBuffer(giftUrl(code), {
  type: "png", width: 900, margin: 4, errorCorrectionLevel: "M", color: { dark: "#1f2a1c", light: "#ffffff" },
});

const spiceNames = {
  pepper: /فلفل|pepper/i, cumin: /كمون|cumin/i, curry: /كاري|كارى|curry/i,
  turmeric: /كركم|turmeric/i, paprika: /بابريكا|بابريكة|paprika/i, coriander: /كزبر|كسبر|coriander/i,
  cinnamon: /قرف[هة]|cinnamon/i, chilli: /شط[هة]|chilli|chili/i, garlic: /ثوم|توم|garlic/i,
};
const bundle = z.object({ components: z.array(z.object({
  nameAr: z.string().nullish(), sku: z.string().optional(), productAr: z.string().nullish(),
  productEn: z.string().nullish(), quantity: z.string().optional(),
})) });
export const bundleFields = { bundleSnapshot: true, product: { select: { productType: true } } } as const;
export const includesBundle = (items: readonly { bundleSnapshot: unknown; product: { productType: string } | null }[]) =>
  items.some((item) => bundle.safeParse(item.bundleSnapshot).success ||
    (item.bundleSnapshot == null && item.product?.productType === "PREDEFINED_BUNDLE"));

export async function getGift(code: string) {
  const order = await prisma.order.findUnique({
    where: { giftCode: code }, select: {
      id: true, placedAt: true, status: true, customerId: true, orderNumber: true,
      grandTotal: true, subtotal: true, discountTotal: true, shippingTotal: true, paymentStatus: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1, select: { method: true } },
      shipments: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true } },
      addressSnapshot: { select: { recipientName: true } },
      customer: { select: { firstName: true, isGuest: true } },
      items: { orderBy: { id: "asc" }, select: {
        productNameArSnapshot: true, productNameEnSnapshot: true, packageNameArSnapshot: true, packageNameEnSnapshot: true,
        quantity: true, unitPrice: true, lineTotal: true, bundleSnapshot: true,
        product: { select: { productType: true, bundleComponents: { where: { bundleSlot: 1 }, orderBy: { sortOrder: "asc" },
          select: { componentPackage: { select: { sku: true, product: { select: { nameAr: true, nameEn: true } } } } } } } },
      } },
    },
  });
  if (!order || order.status === "CANCELED") throw new NotFoundError("Gift unavailable", "GIFT_UNAVAILABLE");
  const name = (order.addressSnapshot?.recipientName || order.customer.firstName || "").trim().split(/\s+/)[0] ?? "";
  const previous = !order.customer.isGuest ? await prisma.order.count({
    where: { customerId: order.customerId, status: { not: "CANCELED" }, OR: [
      { placedAt: { lt: order.placedAt } }, { placedAt: order.placedAt, id: { lt: order.id } },
    ] },
  }) : null;
  const hasBundle = includesBundle(order.items);
  const reward = previous !== null && order.status === "DELIVERED" ? await familyReward(prisma, order.customerId, order.id) : null;
  const items = order.items.map((item) => {
    const parts = bundle.safeParse(item.bundleSnapshot).data?.components ?? [];
    const catalog = item.product?.bundleComponents ?? [];
    const components = parts.map((part) => {
      const product = catalog.find(({ componentPackage }) => componentPackage.sku === part.sku)?.componentPackage.product;
      return { ar: part.productAr || product?.nameAr || part.nameAr, en: part.productEn || product?.nameEn || null,
        quantity: part.quantity ?? null };
    }).filter((part) => part.ar);
    return {
      ar: item.productNameArSnapshot, en: item.productNameEnSnapshot,
      packageAr: item.packageNameArSnapshot, packageEn: item.packageNameEnSnapshot,
      quantity: item.quantity.toString(), price: item.unitPrice.toString(), total: item.lineTotal.toString(),
      components: components.length ? components : catalog.map(({ componentPackage }) => ({
        ar: componentPackage.product.nameAr, en: componentPackage.product.nameEn, quantity: null,
      })), currentComponents: !components.length && catalog.length > 0,
    };
  });
  const names = items.flatMap((item) => [item.ar, item.en, ...item.components.flatMap((part) => [part.ar, part.en])]).join(" ");
  const spices = hasBundle ? Object.entries(spiceNames).filter(([, pattern]) => pattern.test(names)).map(([key]) => key) : [];
  return {
    name: name.slice(0, 40), ordinal: previous === null ? null : previous + 1, hasBundle, spices, reward,
    receipt: {
      number: order.orderNumber, placedAt: order.placedAt, status: order.status, shipment: order.shipments[0]?.status ?? null,
      paymentMethod: order.payments[0]?.method ?? null, paymentStatus: order.paymentStatus,
      items, subtotal: order.subtotal.toString(), discount: order.discountTotal.toString(),
      shipping: order.shippingTotal.toString(), grandTotal: order.grandTotal.toString(), currency: env.DEFAULT_CURRENCY,
    },
  };
}
