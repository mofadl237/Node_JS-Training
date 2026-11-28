"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BaseSyntheticEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { isApiError } from "@/lib/cartError";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/store/dashboardApi";
import { productFormSchema, type TProductForm } from "@/validation/adminProductForm";

export interface IUseProductFormArgs {
  productId?: string;
  defaultValues: TProductForm;
}

export interface IUseProductFormResult {
  form: UseFormReturn<TProductForm>;
  errorKey: string | null;
  slugErrorKey: string | null;
  isBusy: boolean;
  isShaking: boolean;
  submit: (event?: BaseSyntheticEvent) => void;
  handleInvalid: () => void;
}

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
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [slugErrorKey, setSlugErrorKey] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const inFlight = useRef(false);
  const shakeTimeout = useRef<number | null>(null);

  const triggerShake = useCallback(() => {
    setIsShaking(true);
    if (shakeTimeout.current !== null) window.clearTimeout(shakeTimeout.current);
    shakeTimeout.current = window.setTimeout(() => setIsShaking(false), 420);
  }, []);

  useEffect(
    () => () => {
      if (shakeTimeout.current !== null) window.clearTimeout(shakeTimeout.current);
    },
    [],
  );

  const handleInvalid = useCallback(() => {
    const key = "dashboard.errors.validation";
    setErrorKey(key);
    setSlugErrorKey(null);
    toast.error(tRoot(key));
    triggerShake();
  }, [tRoot, triggerShake]);

  const submit = useCallback(
    (event?: BaseSyntheticEvent) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setErrorKey(null);
      setSlugErrorKey(null);
      form.clearErrors("slug");

      void form.handleSubmit(async (values) => {
        try {
          if (productId) await updateProduct({ id: productId, body: values }).unwrap();
          else await createProduct(values).unwrap();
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
          const key = isConflict
            ? "dashboard.products.form.slugConflict"
            : resolveAdminErrorKey(error);
          if (isConflict) {
            setSlugErrorKey(key);
            form.setError("slug", { type: "server", message: "conflict" });
          } else {
            setErrorKey(key);
          }
          toast.error(tRoot(key));
          triggerShake();
        } finally {
          inFlight.current = false;
        }
      }, handleInvalid)(event);
    },
    [createProduct, form, handleInvalid, productId, router, tRoot, triggerShake, updateProduct],
  );

  return {
    form,
    errorKey,
    slugErrorKey,
    isBusy: form.formState.isSubmitting || createState.isLoading || updateState.isLoading,
    isShaking,
    submit,
    handleInvalid,
  };
};
