"use client";

import { useCallback, useState } from "react";
import type { BaseSyntheticEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { isApiError } from "@/lib/apiError";
import {
  conflictFieldFromError,
  firstInvalidPackageField,
} from "@/lib/packageFormErrors";
import {
  buildPackageCreateBody,
  buildPackageUpdateBody,
} from "@/lib/packageFormValues";
import {
  useCreatePackageMutation,
  useUpdatePackageMutation,
} from "@/store/dashboardPackageEndpoints";
import { packageFormSchema, type TPackageForm } from "@/validation/adminPackageForm";
import { usePackageFormShake } from "./usePackageFormShake";

export interface IUsePackageFormArgs {
  productId: string;
  packageId?: string;
  defaultValues: TPackageForm;
}

export interface IUsePackageFormResult {
  form: UseFormReturn<TPackageForm>;
  errorKey: string | null;
  isBusy: boolean;
  isShaking: boolean;
  submit: (event?: BaseSyntheticEvent) => void;
}

export const usePackageForm = ({
  productId,
  packageId,
  defaultValues,
}: IUsePackageFormArgs): IUsePackageFormResult => {
  const router = useRouter();
  const tRoot = useTranslations();
  const [createPackage, createState] = useCreatePackageMutation();
  const [updatePackage, updateState] = useUpdatePackageMutation();
  const { isShaking, triggerShake } = usePackageFormShake();
  const form = useForm<TPackageForm>({
    resolver: zodResolver(packageFormSchema),
    defaultValues,
    mode: "onChange",
  });
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const packagesPath = `/dashboard/products/${encodeURIComponent(productId)}/packages`;

  const submit = useCallback(
    (event?: BaseSyntheticEvent) => {
      event?.preventDefault();
      if (form.formState.isSubmitting || createState.isLoading || updateState.isLoading) return;

      setErrorKey(null);
      form.clearErrors();

      void form.handleSubmit(
        async (values) => {
          try {
            if (packageId) {
              await updatePackage({
                id: packageId,
                body: buildPackageUpdateBody(values),
              }).unwrap();
            } else {
              await createPackage({ body: buildPackageCreateBody(values) }).unwrap();
            }
            form.reset(values);
            toast.success(
              tRoot(
                packageId ? "dashboard.packages.form.updated" : "dashboard.packages.form.created",
              ),
            );
            router.refresh();
            router.push(packagesPath);
          } catch (error) {
            const conflictField = conflictFieldFromError(error);
            if (conflictField) {
              form.setError(conflictField, {
                type: "server",
                message: `dashboard.packages.form.${conflictField}Conflict`,
              });
              form.setFocus(conflictField);
              triggerShake();
              return;
            }
            if (isApiError(error) && error.code === "CHECK_VIOLATION") {
              form.setError("compareAtPrice", {
                type: "server",
                message: "dashboard.validation.priceOrder",
              });
              form.setFocus("compareAtPrice");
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
          const field = firstInvalidPackageField(errors);
          setErrorKey("dashboard.errors.validation");
          if (field) form.setFocus(field);
          triggerShake();
        },
      )();
    },
    [
      createPackage,
      createState.isLoading,
      form,
      packageId,
      packagesPath,
      router,
      tRoot,
      triggerShake,
      updatePackage,
      updateState.isLoading,
    ],
  );

  return {
    form,
    errorKey,
    isBusy: form.formState.isSubmitting || createState.isLoading || updateState.isLoading,
    isShaking,
    submit,
  };
};
