import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { isStoreProductSlug } from "@/lib/storeSlug";
import { storeFetch } from "./storeFetch";

const feed = z.object({ products: z.array(z.object({ slug: z.string(), updatedAt: z.iso.datetime() })) });

export async function sitemapProducts() {
  "use cache";
  cacheTag("store-products");
  const result = await storeFetch<unknown>("store/sitemap");
  const data = result.ok ? feed.safeParse(result.data).data : undefined;
  if (data) {
    cacheLife("minutes");
  } else {
    cacheLife("seconds");
  }
  return data?.products.filter(row => isStoreProductSlug(row.slug)) ?? [];
}
