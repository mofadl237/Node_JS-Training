import "server-only";
import type { IShippingCarrierRow, IShippingOverview, IShippingTariffRow } from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminShippingCarrierListSchema } from "@/validation/adminShippingCarrier";
import { adminShippingTariffListSchema } from "@/validation/adminShippingTariff";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";

export const getAdminShippingOverview = async (): Promise<TAdminResult<IShippingOverview>> => {
  const carriers = await adminFetch<IShippingCarrierRow[]>(
    "shipping-carriers?limit=100&sortBy=name&sortOrder=asc",
    adminShippingCarrierListSchema,
    adminPaginationMetaSchema,
  );
  if (!carriers.ok) return carriers;

  const tariffs = await adminFetch<IShippingTariffRow[]>(
    "shipping-tariffs?limit=100&sortBy=governorate&sortOrder=asc",
    adminShippingTariffListSchema,
    adminPaginationMetaSchema,
  );
  if (!tariffs.ok) return tariffs;

  return {
    ok: true,
    data: { carriers: carriers.data, tariffs: tariffs.data },
  };
};
