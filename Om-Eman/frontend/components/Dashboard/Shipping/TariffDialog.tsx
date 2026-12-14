"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { IShippingCarrierRow, IShippingTariffRow } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  buildTariffCreateBody,
  buildTariffUpdateBody,
  EMPTY_TARIFF_FORM,
  tariffToFormValues,
} from "@/lib/shippingTariffFormValues";
import {
  useCreateShippingTariffMutation,
  useUpdateShippingTariffMutation,
} from "@/store/dashboardShippingEndpoints";
import {
  adminShippingTariffPayloadSchema,
  type TShippingTariffForm,
} from "@/validation/adminShippingTariffForm";
import TariffFields from "./TariffFields";

interface IProps {
  tariff: IShippingTariffRow | null;
  carriers: IShippingCarrierRow[];
  onClose: () => void;
}

const TariffDialog = ({ tariff, carriers, onClose }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const titleId = useId();
  const [createTariff, createState] = useCreateShippingTariffMutation();
  const [updateTariff, updateState] = useUpdateShippingTariffMutation();
  const [isShaking, setIsShaking] = useState(false);
  const isEdit = Boolean(tariff);
  const isBusy = createState.isLoading || updateState.isLoading;
  const form = useForm<TShippingTariffForm>({
    resolver: zodResolver(adminShippingTariffPayloadSchema) as Resolver<TShippingTariffForm>,
    defaultValues: tariff ? tariffToFormValues(tariff) : { ...EMPTY_TARIFF_FORM, carrierId: carriers[0]?.id ?? "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const res = isEdit && tariff
      ? await updateTariff({ id: tariff.id, body: buildTariffUpdateBody(values) })
      : await createTariff(buildTariffCreateBody(values));
    if ("error" in res) {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 420);
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t(isEdit ? "dashboard.shipping.saved" : "dashboard.shipping.created"));
    router.refresh();
    onClose();
  });

  return (
    <>
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={onClose} className="fixed -inset-4 z-50 cursor-default bg-ink/30" />
      <div className="fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
        <Shake isShaking={isShaking}>
          <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-2xl rounded-md border border-ink/10 bg-paper p-5 shadow-floating">
            <h2 id={titleId} className="font-display text-xl text-ink">
              {t(isEdit ? "dashboard.shipping.dialogEditTariff" : "dashboard.shipping.dialogCreateTariff")}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{t("dashboard.shipping.dialogNote")}</p>
            <form className="mt-4 space-y-4" onSubmit={(event) => void onSubmit(event)}>
              <TariffFields form={form} carriers={carriers} isBusy={isBusy} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="soft" onClick={onClose}>{t("dashboard.shipping.cancel")}</Button>
                <Button type="submit" isLoading={isBusy}>{t("dashboard.shipping.save")}</Button>
              </div>
            </form>
          </div>
        </Shake>
      </div>
    </>
  );
};

export default TariffDialog;
