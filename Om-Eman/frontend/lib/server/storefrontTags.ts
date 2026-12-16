import "server-only";
import { revalidateStorefrontTags } from "./storefrontRevalidate";

export const STORE_PRODUCTS_TAG = "store-products";
export const STORE_CATEGORIES_TAG = "store-categories";

export const storeProductTag = (slug: string): string => `store-product-${slug}`;

export const revalidateProductTags = (
  slugs: readonly (string | null | undefined)[],
): void => {
  const productTags = slugs
    .filter((slug): slug is string => typeof slug === "string" && slug.length > 0)
    .map(storeProductTag);
  revalidateStorefrontTags([STORE_PRODUCTS_TAG, STORE_CATEGORIES_TAG, ...productTags]);
};

export const revalidateCatalogTags = (): void =>
  revalidateStorefrontTags([STORE_PRODUCTS_TAG, STORE_CATEGORIES_TAG]);
