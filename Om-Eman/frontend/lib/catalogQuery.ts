const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PAGE_SIZE = 12;

export type TCatalogSort = "newest" | "price_asc" | "price_desc" | "name";

const SORTS: readonly TCatalogSort[] = ["newest", "price_asc", "price_desc", "name"];

export interface INormalizedCatalogQuery {
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  sort: TCatalogSort;
  page: number;
}

type TSearchParam = string | string[] | undefined;

const pickSingle = (value: TSearchParam): string | undefined =>
  typeof value === "string" ? value : undefined;

const pickSlug = (value: TSearchParam): string | undefined => {
  const slug = pickSingle(value)?.trim();
  if (!slug || slug.length > 200 || !SLUG_PATTERN.test(slug)) return undefined;
  return slug;
};

const pickSort = (value: TSearchParam): TCatalogSort => {
  const sort = pickSingle(value);
  return sort && (SORTS as readonly string[]).includes(sort)
    ? (sort as TCatalogSort)
    : "newest";
};

const pickPage = (value: TSearchParam): number => {
  const raw = pickSingle(value);
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const page = Number(raw);
  return Number.isSafeInteger(page * PAGE_SIZE) && page > 0 ? page : 1;
};

const pickPrice = (value: TSearchParam) => {
  const raw = pickSingle(value)?.trim();
  if (!raw || !/^\d+(?:\.\d{1,4})?$/.test(raw)) return undefined;
  return Number(raw) <= 1_000_000 ? Number(raw) : undefined;
};

export const normalizeCatalogSearchParams = (
  searchParams: Record<string, TSearchParam>,
): INormalizedCatalogQuery => ({
  category: pickSlug(searchParams.category),
  subcategory: pickSlug(searchParams.subcategory),
  minPrice: pickPrice(searchParams.minPrice),
  maxPrice: pickPrice(searchParams.maxPrice),
  inStock: searchParams.inStock === "true",
  featured: searchParams.featured === "true",
  sort: pickSort(searchParams.sort),
  page: pickPage(searchParams.page),
});

export const catalogParams = (query: INormalizedCatalogQuery): URLSearchParams => {
  const params = new URLSearchParams({
    sort: query.sort,
    page: String(query.page),
  });
  if (query.category) params.set("category", query.category);
  if (query.subcategory) params.set("subcategory", query.subcategory);
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.inStock) params.set("inStock", "true");
  if (query.featured) params.set("featured", "true");
  return params;
};

export const buildCatalogProductsPath = (query: INormalizedCatalogQuery, limit = PAGE_SIZE): string =>
  `store/products?${catalogParams(query)}&limit=${limit}`;
