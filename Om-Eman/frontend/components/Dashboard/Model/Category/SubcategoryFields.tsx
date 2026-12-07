"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { useCategoryImageUpload } from "@/hooks/useCategoryImageUpload";
import type { IAdminCategory } from "@/interface";
import type { TLocale } from "@/lib/locale";
import type { TAdminSubcategoryCreateForm } from "@/validation/adminSubcategoryForm";

interface IProps {
  form: UseFormReturn<TAdminSubcategoryCreateForm>;
  locale: TLocale;
  categories: IAdminCategory[];
  isBusy: boolean;
  onSlugManual: () => void;
  showSlugWarning: boolean;
}

const nameOf = (locale: TLocale, ar: string, en: string | null) => (locale === "ar" ? ar : en ?? ar);

const SubcategoryFields = ({ form, locale, categories, isBusy, onSlugManual, showSlugWarning }: IProps) => {
  const t = useTranslations();
  const imageUrl = form.watch("imageUrl") ?? "";
  const upload = useCategoryImageUpload({ onUploaded: (url) => form.setValue("imageUrl", url, { shouldDirty: true, shouldValidate: true }) });
  const err = form.formState.errors;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm font-medium text-ink sm:col-span-2">{t("dashboard.categories.parentCategory")}
        <select className="mt-1 min-h-11 w-full rounded-sm border border-ink/20 bg-paper px-3 text-sm text-ink" disabled={isBusy} {...form.register("categoryId")}>
          {categories.map((c) => <option key={c.id} value={c.id}>{nameOf(locale, c.nameAr, c.nameEn)}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium text-ink">{t("dashboard.categories.nameAr")}
        <Input dir="rtl" className="mt-1" disabled={isBusy} {...form.register("nameAr")} />
        {err.nameAr ? <p className="mt-1 text-xs text-danger">{t(err.nameAr.message ?? "dashboard.validation.requiredField")}</p> : null}
      </label>
      <label className="block text-sm font-medium text-ink">{t("dashboard.categories.nameEn")}
        <Input dir="ltr" className="mt-1" disabled={isBusy} {...form.register("nameEn")} />
      </label>
      <label className="block text-sm font-medium text-ink sm:col-span-2">{t("dashboard.categories.slug")}
        <Input dir="ltr" className="mt-1" disabled={isBusy} {...form.register("slug", { onChange: onSlugManual })} />
        <p className="mt-1 text-xs text-ink-soft">{t("dashboard.categories.slugHint")}</p>
        {showSlugWarning ? <p className="mt-1 text-xs text-accent">{t("dashboard.categories.slugWarning")}</p> : null}
        {err.slug ? <p className="mt-1 text-xs text-danger">{t(err.slug.message ?? "dashboard.validation.requiredField")}</p> : null}
      </label>
      <label className="block text-sm font-medium text-ink">{t("dashboard.categories.descriptionAr")}
        <textarea dir="rtl" className="mt-1 min-h-24 w-full rounded-sm border border-ink/20 bg-paper px-3 py-2 text-sm text-ink" disabled={isBusy} {...form.register("descriptionAr")} />
      </label>
      <label className="block text-sm font-medium text-ink">{t("dashboard.categories.descriptionEn")}
        <textarea dir="ltr" className="mt-1 min-h-24 w-full rounded-sm border border-ink/20 bg-paper px-3 py-2 text-sm text-ink" disabled={isBusy} {...form.register("descriptionEn")} />
      </label>
      <label className="block text-sm font-medium text-ink">{t("dashboard.categories.sortOrderField")}
        <Input type="number" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("sortOrder", { valueAsNumber: true })} />
      </label>
      <label className="flex items-center gap-2 self-end text-sm font-medium text-ink">
        <input type="checkbox" className="size-4" disabled={isBusy} {...form.register("isActive")} />
        {t("dashboard.categories.isActive")}
      </label>
      <div className="space-y-2 sm:col-span-2">
        <p className="text-sm font-medium text-ink">{t("dashboard.categories.imageUrl")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={isBusy || upload.isUploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload.upload(f); e.currentTarget.value = ""; }} className="text-sm text-ink-soft" />
          {imageUrl ? <button type="button" className="text-sm text-danger underline" onClick={() => form.setValue("imageUrl", "", { shouldDirty: true, shouldValidate: true })}>{t("dashboard.categories.imageRemove")}</button> : null}
        </div>
        {upload.isUploading ? <p className="text-xs text-ink-soft">{t("dashboard.categories.uploading")}</p> : null}
        {upload.error ? <p className="text-xs text-danger">{t(upload.error)}</p> : null}
        {imageUrl ? <p className="break-all text-xs text-ink-soft" dir="ltr">{imageUrl}</p> : <p className="text-xs text-ink-soft">{t("dashboard.categories.noImage")}</p>}
      </div>
    </div>
  );
};

export default SubcategoryFields;
