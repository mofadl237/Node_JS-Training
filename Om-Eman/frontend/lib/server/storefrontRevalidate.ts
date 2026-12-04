import "server-only";
import { revalidateTag } from "next/cache";

const REVALIDATE_PROFILE = { expire: 0 } as const;

const logRevalidationError = (error: unknown): void => {
  const detail = error instanceof Error ? error.message : String(error);
  console.error("[storefront-revalidate]", detail);
};

export const revalidateStorefrontTags = (tags: readonly string[]): void => {
  const uniqueTags = [...new Set(tags.filter((tag) => tag.length > 0))];
  for (const tag of uniqueTags) {
    try {
      revalidateTag(tag, REVALIDATE_PROFILE);
    } catch (error) {
      logRevalidationError(error);
    }
  }
};

export const revalidateStorefrontProduct = (
  slugs: readonly (string | null | undefined)[],
): void => {
  const productTags = slugs
    .filter((slug): slug is string => typeof slug === "string" && slug.length > 0)
    .map((slug) => `store-product-${slug}`);
  revalidateStorefrontTags(["store-products", ...productTags]);
};
