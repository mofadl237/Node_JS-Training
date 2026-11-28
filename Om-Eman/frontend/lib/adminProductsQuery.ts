import type { z } from "zod";
import type { TAdminProductQueryForm } from "@/validation/adminProduct";
import { adminProductQuerySchema } from "@/validation/adminProduct";

export type TAdminProductsQuery = TAdminProductQueryForm;
export type TAdminProductsSearchParam = string | string[] | undefined;

const firstValue = (value: TAdminProductsSearchParam): string | undefined =>
  typeof value === "string" ? value : undefined;

const parseValue = <T>(
  schema: z.ZodType<T>,
  value: string | undefined,
  fallback: T,
): T => {
  const parsed = schema.safeParse(value);
  return parsed.success ? parsed.data : fallback;
};

const defaults = adminProductQuerySchema.parse({});

export const normalizeAdminProductsQuery = (
  params: Record<string, TAdminProductsSearchParam>,
): TAdminProductsQuery => ({
  q: parseValue(adminProductQuerySchema.shape.q, firstValue(params.q), defaults.q),
  page: parseValue(adminProductQuerySchema.shape.page, firstValue(params.page), defaults.page),
  limit: parseValue(adminProductQuerySchema.shape.limit, firstValue(params.limit), defaults.limit),
  sortBy: parseValue(adminProductQuerySchema.shape.sortBy, firstValue(params.sortBy), defaults.sortBy),
  sortOrder: parseValue(adminProductQuerySchema.shape.sortOrder, firstValue(params.sortOrder), defaults.sortOrder),
});

export const buildAdminProductsPath = (query: TAdminProductsQuery): string => {
  const normalized = adminProductQuerySchema.parse(query);
  const params = new URLSearchParams({
    page: String(normalized.page),
    limit: String(normalized.limit),
    sortBy: normalized.sortBy,
    sortOrder: normalized.sortOrder,
  });
  if (normalized.q) params.set("q", normalized.q);
  return `products?${params.toString()}`;
};
