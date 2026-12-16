"use client";

import { useCallback } from "react";
import type { BaseSyntheticEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
  useForm,
  type FieldErrors,
  type FieldPath,
  type UseFormReturn,
} from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { isApiError } from "@/lib/apiError";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  buildProductCreateBody,
  buildProductUpdateBody,
} from "@/lib/productFormValues";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/store/dashboardApi";
import { productFormSchema, type TProductForm } from "@/validation/adminProductForm";
import { useProductFormErrors } from "./useProductFormErrors";

export interface IUseProductFormArgs {
  productId?: string;
  defaultValues: TProductForm;
}

export interface IUseProductFormResult {
  form: UseFormReturn<TProductForm>;
  errorKey: string | null;
  isBusy: boolean;
  isShaking: boolean;
  submit: (event?: BaseSyntheticEvent) => void;
}

const FIELD_FOCUS_ORDER: readonly (keyof TProductForm)[] = [
  "primarySubcategoryId",
  "categoryIds",
  "nameAr",
  "slug",
  "nameEn",
  "brand",
  "descriptionAr",
  "descriptionEn",
  "productType",
  "status",
  "isFeatured",
];

const firstInvalidField = (errors: FieldErrors<TProductForm>): FieldPath<TProductForm> | null =>
  FIELD_FOCUS_ORDER.find((field) => Boolean(errors[field])) ?? null;

export const useProductForm = ({
  productId,
  defaultValues,
}: IUseProductFormArgs): IUseProductFormResult => {
  const router = useRouter();
  const tRoot = useTranslations();
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();
  const form = useForm<TProductForm>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: "onChange",
  });
  const { errorKey, setErrorKey, isShaking, triggerShake } = useProductFormErrors();
  const { dirtyFields, isSubmitting } = form.formState;

  const submit = useCallback(
    (event?: BaseSyntheticEvent) => {
      event?.preventDefault();
      if (isSubmitting || createState.isLoading || updateState.isLoading) return;

      setErrorKey(null);
      form.clearErrors();

      void form.handleSubmit(
        async (values) => {
          try {
            if (productId) {
              await updateProduct({
                id: productId,
                body: buildProductUpdateBody(values, dirtyFields),
              }).unwrap();
            } else {
              await createProduct(buildProductCreateBody(values)).unwrap();
            }
            form.reset(values);
            toast.success(
              tRoot(
                productId
                  ? "dashboard.products.form.statusUpdated"
                  : "dashboard.products.form.statusCreated",
              ),
            );
            router.refresh();
            router.push("/dashboard/products");
          } catch (error) {
            const isConflict = isApiError(error) && error.code === "CONFLICT";
            if (isConflict) {
              form.setError("slug", {
                type: "server",
                message: "dashboard.products.form.slugConflict",
              });
              form.setFocus("slug");
              triggerShake();
              return;
            }
            const key = resolveAdminErrorKey(error);
            setErrorKey(key);
            toast.error(tRoot(key));
            triggerShake();
          }
        },
        (errors) => {
          const field = firstInvalidField(errors);
          setErrorKey("dashboard.errors.validation");
          if (field) form.setFocus(field);
          triggerShake();
        },
      )();
    },
    [createProduct, createState.isLoading, dirtyFields, form, isSubmitting, productId, router, setErrorKey, tRoot, triggerShake, updateProduct, updateState.isLoading],
  );

  return {
    form,
    errorKey,
    isBusy: isSubmitting || createState.isLoading || updateState.isLoading,
    isShaking,
    submit,
  };
};
