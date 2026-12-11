import { Prisma } from "@prisma/client";
import { BadRequestError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";

export interface IAddressSnapshotRecord {
  recipientName: string;
  phone: string;
  governorate: string;
  city: string;
  district: string | null;
  street: string;
  building: string | null;
  floor: string | null;
  landmark: string | null;
  latitude: Prisma.Decimal | null;
  longitude: Prisma.Decimal | null;
}

export function addressJson(
  snapshot: IAddressSnapshotRecord,
): Prisma.InputJsonValue {
  return {
    recipientName: snapshot.recipientName,
    phone: snapshot.phone,
    governorate: snapshot.governorate,
    city: snapshot.city,
    district: snapshot.district,
    street: snapshot.street,
    building: snapshot.building,
    floor: snapshot.floor,
    landmark: snapshot.landmark,
    latitude: snapshot.latitude?.toString() ?? null,
    longitude: snapshot.longitude?.toString() ?? null,
  };
}

export function customerNameOf(
  customer: { firstName: string | null; lastName: string | null },
  address: IAddressSnapshotRecord | null,
): string {
  const fromCustomer = [customer.firstName, customer.lastName]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" ")
    .trim();
  const name = fromCustomer || address?.recipientName || "";
  if (!name) {
    throw new BadRequestError(
      "The order has no customer name to print on the invoice",
      "INVOICE_CUSTOMER_NAME_MISSING",
    );
  }
  return name;
}

export async function readTaxRate(
  tx: ITransactionClient,
): Promise<Prisma.Decimal | null> {
  const setting = await tx.systemSetting.findUnique({
    where: { key: "TAX_RATE" },
    select: { value: true },
  });
  const raw = setting?.value as { rate?: unknown } | null | undefined;
  if (typeof raw?.rate !== "number" || !Number.isFinite(raw.rate)) return null;
  if (raw.rate < 0 || raw.rate > 1) return null;
  return new Prisma.Decimal(raw.rate);
}

export function lineDescription(
  product: string,
  packageName: string | null,
): string {
  return packageName ? `${product} - ${packageName}` : product;
}

export interface IInvoiceLineSource {
  id: string;
  productPackageId: string | null;
  productNameArSnapshot: string;
  productNameEnSnapshot: string | null;
  packageNameArSnapshot: string | null;
  packageNameEnSnapshot: string | null;
  skuSnapshot: string;
  quantity: Prisma.Decimal;
  unitPrice: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  taxRateSnapshot: Prisma.Decimal | null;
  taxAmount: Prisma.Decimal;
  lineTotal: Prisma.Decimal;
}

export function buildInvoiceLines(
  invoiceId: string,
  items: IInvoiceLineSource[],
): Prisma.InvoiceLineCreateManyInput[] {
  return items.map((item) => ({
    invoiceId,
    orderItemId: item.id,
    productPackageId: item.productPackageId,
    descriptionAr: lineDescription(
      item.productNameArSnapshot,
      item.packageNameArSnapshot,
    ),
    descriptionEn: item.productNameEnSnapshot
      ? lineDescription(
          item.productNameEnSnapshot,
          item.packageNameEnSnapshot,
        )
      : item.packageNameEnSnapshot,
    sku: item.skuSnapshot,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    discountAmount: item.discountAmount,
    taxRate: item.taxRateSnapshot,
    taxAmount: item.taxAmount,
    lineTotal: item.lineTotal,
  }));
}
