"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { slugifyName } from "@/lib/slugify";
import { useCreateSubcategoryMutation, useUpdateSubcategoryMutation } from "@/store/dashboardCatalogEndpoints";
import { adminSubcategoryCreateSchema, type TAdminSubcategoryCreateForm } from "@/validation/adminSubcategoryForm";
import SubcategoryFields from "./SubcategoryFields";

interface IProps {
  locale: TLocale;
  categories: IAdminCategory[];
  subcategory: IAdminSubcategory | null;
  defaultCategoryId: string;
  onClose: () => void;
}

const SubcategoryDialog = ({ locale, categories, subcategory, defaultCategoryId, onClose }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const titleId = useId();
  const [createSubcategory, createState] = useCreateSubcategoryMutation();
  const [updateSubcategory, updateState] = useUpdateSubcategoryMutation();
  const isEdit = Boolean(subcategory);
  const form = useForm<TAdminSubcategoryCreateForm>({
    resolver: zodResolver(adminSubcategoryCreateSchema) as Resolver<TAdminSubcategoryCreateForm>,
    defaultValues: {
      categoryId: subcategory?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? "",
      nameAr: subcategory?.nameAr ?? "",
      nameEn: subcategory?.nameEn ?? "",
      slug: subcategory?.slug ?? "",
      descriptionAr: subcategory?.descriptionAr ?? "",
      descriptionEn: subcategory?.descriptionEn ?? "",
      imageUrl: subcategory?.imageUrl ?? "",
      sortOrder: subcategory?.sortOrder ?? 0,
      isActive: subcategory?.isActive ?? true,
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
    const res = isEdit && subcategory
      ? await updateSubcategory({ id: subcategory.id, body })
      : await createSubcategory({ body });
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
            <h2 id={titleId} className="font-display text-xl text-ink">{t(isEdit ? "dashboard.categories.dialogEditSubcategory" : "dashboard.categories.dialogCreateSubcategory")}</h2>
            <form className="mt-4 space-y-4" onSubmit={(e) => void onSubmit(e)}>
              <SubcategoryFields form={form} locale={locale} categories={categories} isBusy={createState.isLoading || updateState.isLoading} onSlugManual={() => setSlugTouched(true)} showSlugWarning={isEdit && form.formState.dirtyFields.slug === true} />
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

export default SubcategoryDialog;
