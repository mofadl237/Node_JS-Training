import { z } from "zod";
import type { IUnwrapped } from "@/interface";
import { adminPackageUrl, adminProductUrl, requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminPackageIdSchema } from "@/validation/adminPackage";
import { adminProductIdSchema } from "@/validation/adminProduct";
import { dashboardApi } from "./dashboardApi";

interface IDeleteItem {
  kind: "product" | "package";
  id: string;
}

const deleteApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    deleteCatalogItem: build.mutation<IUnwrapped<null>, IDeleteItem>({
      queryFn: ({ kind, id }) => {
        const isProduct = kind === "product";
        const parsed = (isProduct ? adminProductIdSchema : adminPackageIdSchema).safeParse(id);
        if (!parsed.success) return dashboardValidationError();
        const url = isProduct ? adminProductUrl(parsed.data) : adminPackageUrl(parsed.data);
        return requestAdmin({ url, method: "DELETE", schema: z.null() });
      },
      invalidatesTags: ["AdminProducts", "AdminPackages", "AdminImages"],
    }),
  }),
});

export const { useDeleteCatalogItemMutation } = deleteApi;
