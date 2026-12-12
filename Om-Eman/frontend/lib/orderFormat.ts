import type { IOrderCustomer, IOrderItem } from "@/interface";
import { pickLocalized } from "@/lib/localized";

export const orderCustomerName = (
  customer: Pick<IOrderCustomer, "firstName" | "lastName">,
  fallback: string,
): string => {
  const name = [customer.firstName, customer.lastName]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" ")
    .trim();
  return name || fallback;
};

export const orderItemName = (locale: string, item: IOrderItem): string =>
  pickLocalized(locale, item.productNameArSnapshot, item.productNameEnSnapshot) ??
  item.productNameArSnapshot;

export const orderPackageName = (locale: string, item: IOrderItem): string | null =>
  pickLocalized(locale, item.packageNameArSnapshot, item.packageNameEnSnapshot);

export const toDateInputValue = (iso: string | null | undefined): string => {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : iso.slice(0, 10);
};
