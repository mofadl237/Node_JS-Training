"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { FormCheckbox } from "@/components/Dashboard/Products/Form/FormCheckbox";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import { buildCarrierCreateBody, EMPTY_CARRIER_FORM } from "@/lib/shippingTariffFormValues";
import { useCreateShippingCarrierMutation } from "@/store/dashboardShippingEndpoints";
import { adminShippingCarrierPayloadSchema, type TShippingCarrierForm } from "@/validation/adminShippingTariffForm";

const CarrierDialog = ({ onClose }: { onClose: () => void }) => {
  const t = useTranslations();
  const router = useRouter();
  const [createCarrier, createState] = useCreateShippingCarrierMutation();
  const [isShaking, setIsShaking] = useState(false);
  const form = useForm<TShippingCarrierForm>({
    resolver: zodResolver(adminShippingCarrierPayloadSchema) as Resolver<TShippingCarrierForm>,
    defaultValues: EMPTY_CARRIER_FORM,
  });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    const res = await createCarrier(buildCarrierCreateBody(values));
    if ("error" in res) {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 420);
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t("dashboard.shipping.carrierCreated"));
    router.refresh();
    onClose();
  });

  return (
    <>
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={onClose} className="fixed -inset-4 z-50 cursor-default bg-ink/30" />
      <div className="fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
        <Shake isShaking={isShaking}>
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-md border border-ink/10 bg-paper p-5 shadow-floating">
            <h2 className="font-display text-xl text-ink">{t("dashboard.shipping.addCarrier")}</h2>
            <form className="mt-4 space-y-4" onSubmit={(event) => void onSubmit(event)}>
              <label className="block text-sm font-medium text-ink">
                {t("dashboard.shipping.fields.carrierName")}
                <Input {...form.register("name")} disabled={createState.isLoading} hasError={Boolean(errors.name)} className="mt-1" />
                {errors.name ? <FormFieldError id="carrier-name-error" message={t(errors.name.message ?? "dashboard.validation.required")} /> : null}
              </label>
              <label className="block text-sm font-medium text-ink">
                {t("dashboard.shipping.fields.carrierCode")}
                <Input {...form.register("code")} disabled={createState.isLoading} hasError={Boolean(errors.code)} className="mt-1" />
                {errors.code ? <FormFieldError id="carrier-code-error" message={t(errors.code.message ?? "dashboard.validation.required")} /> : null}
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-ink">
                <FormCheckbox disabled={createState.isLoading} {...form.register("isActive")} />
                {t("dashboard.shipping.fields.isActive")}
              </label>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="soft" onClick={onClose}>{t("dashboard.shipping.cancel")}</Button>
                <Button type="submit" isLoading={createState.isLoading}>{t("dashboard.shipping.save")}</Button>
              </div>
            </form>
          </div>
        </Shake>
      </div>
    </>
  );
};

export default CarrierDialog;
