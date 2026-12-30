import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { productHref, PRODUCTS_HREF } from "@/lib/routes";
import { sitemapProducts } from "@/lib/server/sitemapProducts";

function localized(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const languages = { ar: `${SITE_URL}/ar${path}`, en: `${SITE_URL}/en${path}` };
  return Object.values(languages).map(url => ({ url, alternates: { languages },
    ...(lastModified ? { lastModified } : { changeFrequency: "daily" as const, priority: path ? 0.9 : 1 }),
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await sitemapProducts();
  return [...localized(""), ...localized(PRODUCTS_HREF),
    ...products.flatMap(row => localized(productHref(row.slug), row.updatedAt))];
}
