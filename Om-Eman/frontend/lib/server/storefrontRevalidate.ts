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
