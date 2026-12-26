import type { Metadata } from "next";
import { SITE_URL } from "@/lib/config";
import type { TLocale } from "@/lib/locale";

export const BRAND_NAME = "Om Eman";

export interface ISeoImage {
  url: string;
  width?: number;
  height?: number;
  alt: string;
}

interface IBuildMetadataProps {
  title: string;
  description: string;
  path?: string;
  locale: TLocale;
  isNoIndex?: boolean;
  ogImage?: ISeoImage;
}

const OTHER_LOCALE: Record<TLocale, TLocale> = { ar: "en", en: "ar" };
const OG_LOCALE: Record<TLocale, string> = { ar: "ar_EG", en: "en_US" };
const DEFAULT_LOCALE: TLocale = "ar";

export const localizedSiteUrl = (locale: string, path: string): string =>
  `${SITE_URL.replace(/\/+$/, "")}/${locale}${path}`;

export const buildMetadata = ({
  title,
  description,
  path = "",
  locale,
  isNoIndex = false,
  ogImage,
}: IBuildMetadataProps): Metadata => {
  const canonicalUrl = localizedSiteUrl(locale, path);
  const otherLocale = OTHER_LOCALE[locale];
  const arabicUrl = localizedSiteUrl("ar", path);
  const defaultUrl = localizedSiteUrl(DEFAULT_LOCALE, path);

  return {
    title,
    description,
    robots: isNoIndex ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        [locale]: canonicalUrl,
        [otherLocale]: localizedSiteUrl(otherLocale, path),
        "ar-EG": arabicUrl,
        "x-default": defaultUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: BRAND_NAME,
      locale: OG_LOCALE[locale],
      alternateLocale: [OG_LOCALE[otherLocale]],
      type: "website",
      images: ogImage ? [ogImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
};
