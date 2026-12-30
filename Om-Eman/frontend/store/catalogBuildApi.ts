import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { buildResult, partRows, type TBuild, type TBuildResult, type TPart } from "@/validation/catalogBuild";
import { dashboardApi } from "./dashboardApi";

const api = dashboardApi.injectEndpoints({
  endpoints: build => ({
    catalogParts: build.query<IUnwrapped<TPart[]>, string>({
      queryFn: q => requestAdmin({ method: "GET", url: `/api/admin/products/builder/parts?q=${encodeURIComponent(q)}`, schema: partRows }),
      providesTags: ["AdminProducts"], keepUnusedDataFor: 0,
    }),
    saveBuild: build.mutation<IUnwrapped<TBuildResult>, TBuild>({
      queryFn: body => requestAdmin({ method: "POST", url: "/api/admin/products/builder/save", body, schema: buildResult }),
      invalidatesTags: ["AdminProducts"],
    }),
  }),
});
export const { useCatalogPartsQuery, useSaveBuildMutation } = api;
