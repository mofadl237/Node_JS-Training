import type { IShippingTariffCreatePayload } from "@/interface";
import { buildQuery } from "./server/admin/routeTypes";

export const adminShippingCarriersUrl = (): string =>
  "/api/admin/shipping-carriers?page=1&limit=100&sortBy=name&sortOrder=asc";

export const adminShippingTariffsUrl = (): string => {
  const params = buildQuery({
    page: 1,
    limit: 100,
    sortBy: "governorate",
    sortOrder: "asc",
  });
  return `/api/admin/shipping-tariffs?${params.toString()}`;
};

export const adminShippingTariffUrl = (id: string): string =>
  `/api/admin/shipping-tariffs/${encodeURIComponent(id)}`;

export type TShippingTariffPayload = IShippingTariffCreatePayload;
