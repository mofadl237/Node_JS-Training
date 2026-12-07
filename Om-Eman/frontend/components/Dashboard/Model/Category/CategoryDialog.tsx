"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { IAdminCategory } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { slugifyName } from "@/lib/slugify";
import { useCreateCategoryMutation, useUpdateCategoryMutation } from "@/store/dashboardCatalogEndpoints";
import { adminCategoryCreateSchema, type TAdminCategoryCreateForm } from "@/validation/adminCategoryForm";
import CategoryFields from "./CategoryFields";

interface IProps {
  locale: TLocale;
  category: IAdminCategory | null;
  onClose: () => void;
}

const CategoryDialog = ({ locale, category, onClose }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const titleId = useId();
  const [createCategory, createState] = useCreateCategoryMutation();
  const [updateCategory, updateState] = useUpdateCategoryMutation();
  const isEdit = Boolean(category);
  const form = useForm<TAdminCategoryCreateForm>({
    resolver: zodResolver(adminCategoryCreateSchema) as Resolver<TAdminCategoryCreateForm>,
    defaultValues: {
      nameAr: category?.nameAr ?? "",
      nameEn: category?.nameEn ?? "",
      slug: category?.slug ?? "",
      descriptionAr: category?.descriptionAr ?? "",
      descriptionEn: category?.descriptionEn ?? "",
      imageUrl: category?.imageUrl ?? "",
      sortOrder: category?.sortOrder ?? 0,
      isActive: category?.isActive ?? true,
    },
  });
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [isShaking, setIsShaking] = useState(false);
  const nameEn = form.watch("nameEn");
  const prevNameEn = useRef(nameEn);
  useEffect(() => {
    if (isEdit || slugTouched) return;
    if (nameEn !== prevNameEn.current) {
      form.setValue("slug", slugifyName(nameEn ?? ""), { shouldDirty: true, shouldValidate: true });
      prevNameEn.current = nameEn;
    }
  }, [form, isEdit, nameEn, slugTouched]);

  const onSubmit = form.handleSubmit(async (values) => {
    const body = {
      ...values,
      nameEn: values.nameEn?.trim() || null,
      descriptionAr: values.descriptionAr?.trim() || null,
      descriptionEn: values.descriptionEn?.trim() || null,
      imageUrl: values.imageUrl?.trim() || null,
    };
    const res = isEdit && category
      ? await updateCategory({ id: category.id, body })
      : await createCategory({ body });
    if ("error" in res) {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 420);
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t("dashboard.categories.saved"));
    router.refresh();
    onClose();
  });

  return (
    <>
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={onClose} className="fixed -inset-4 z-50 cursor-default bg-ink/30" />
      <div className="fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
        <Shake isShaking={isShaking}>
          <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-2xl rounded-md border border-ink/10 bg-paper p-5 shadow-floating">
            <h2 id={titleId} className="font-display text-xl text-ink">{t(isEdit ? "dashboard.categories.dialogEditCategory" : "dashboard.categories.dialogCreateCategory")}</h2>
            <form className="mt-4 space-y-4" onSubmit={(e) => void onSubmit(e)}>
              <CategoryFields form={form} locale={locale} isBusy={createState.isLoading || updateState.isLoading} onSlugManual={() => setSlugTouched(true)} showSlugWarning={isEdit && form.formState.dirtyFields.slug === true} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="soft" onClick={onClose}>{t("dashboard.categories.cancel")}</Button>
                <Button type="submit" isLoading={createState.isLoading || updateState.isLoading}>{t("dashboard.categories.save")}</Button>
              </div>
            </form>
          </div>
        </Shake>
      </div>
    </>
  );
};

export default CategoryDialog;
