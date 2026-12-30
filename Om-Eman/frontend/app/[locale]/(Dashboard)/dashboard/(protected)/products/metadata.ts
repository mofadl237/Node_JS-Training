import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

interface IProps {
  params: Promise<{ locale: string }>;
}

interface IEditProps {
  params: Promise<{ locale: string; id: string }>;
}

interface IPackageEditProps {
  params: Promise<{ locale: string; id: string; packageId: string }>;
}

export const generateProductsMetadata = async ({ params }: IProps): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("title"),
    description: t("description"),
    path: "/dashboard/products",
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generateProductNewMetadata = async ({ params }: IProps): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("newTitle"),
    description: t("newDescription"),
    path: "/dashboard/products/new",
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generateProductEditMetadata = async ({ params }: IEditProps): Promise<Metadata> => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("editTitle"),
    description: t("editDescription"),
    path: `/dashboard/products/${encodeURIComponent(id)}/edit`,
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generateProductPackagesMetadata = async ({ params }: IEditProps): Promise<Metadata> => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("packagesTitle"),
    description: t("packagesDescription"),
    path: `/dashboard/products/${encodeURIComponent(id)}/packages`,
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generatePackageNewMetadata = async ({ params }: IEditProps): Promise<Metadata> => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("packageNewTitle"),
    description: t("packageNewDescription"),
    path: `/dashboard/products/${encodeURIComponent(id)}/packages/new`,
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generatePackageEditMetadata = async ({
  params,
}: IPackageEditProps): Promise<Metadata> => {
  const { locale, id, packageId } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("packageEditTitle"),
    description: t("packageEditDescription"),
    path: `/dashboard/products/${encodeURIComponent(id)}/packages/${encodeURIComponent(packageId)}/edit`,
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generateProductImagesMetadata = async ({ params }: IEditProps): Promise<Metadata> => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.products.meta" });

  return buildMetadata({
    title: t("imagesTitle"),
    description: t("imagesDescription"),
    path: `/dashboard/products/${encodeURIComponent(id)}/images`,
    locale: safeLocale,
    isNoIndex: true,
  });
};
export const generateBundleMetadata = async ({ params }: IProps): Promise<Metadata> => {
  const { locale } = await params;
  const safe = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safe, namespace: "builder" });
  return buildMetadata({ title: t("bundle"), description: t("search"), locale: safe, path: "/dashboard/products/new-bundle", isNoIndex: true });
};
