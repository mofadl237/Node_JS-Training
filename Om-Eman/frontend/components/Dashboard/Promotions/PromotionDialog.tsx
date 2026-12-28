"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { IPromotionRow } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  buildPromotionCreateBody,
  buildPromotionUpdateBody,
  createPromotionFormValues,
  promotionToFormValues,
} from "@/lib/promotionFormValues";
import {
  useCreatePromotionMutation,
  useUpdatePromotionMutation,
} from "@/store/dashboardPromotionEndpoints";
import {
  adminPromotionFormSchema,
  type TPromotionForm,
} from "@/validation/adminPromotionForm";
import PromotionFields from "./PromotionFields";

interface IProps {
  promotion: IPromotionRow | null;
  onClose: () => void;
  shippingOnly?: boolean;
}

const PromotionDialog = ({ promotion, onClose, shippingOnly = false }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const titleId = useId();
  const [createPromotion, createState] = useCreatePromotionMutation();
  const [updatePromotion, updateState] = useUpdatePromotionMutation();
  const [isShaking, setIsShaking] = useState(false);
  const isEdit = Boolean(promotion);
  const isBusy = createState.isLoading || updateState.isLoading;
  const form = useForm<TPromotionForm>({
    resolver: zodResolver(adminPromotionFormSchema) as Resolver<TPromotionForm>,
    defaultValues: promotion
      ? promotionToFormValues(promotion)
      : createPromotionFormValues(shippingOnly ? "AMOUNT_OFF" : "PERCENTAGE"),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const res =
      isEdit && promotion
        ? await updatePromotion({
            id: promotion.id,
            body: buildPromotionUpdateBody(values),
          })
        : await createPromotion(buildPromotionCreateBody(values));
    if ("error" in res) {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 420);
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t(isEdit ? "dashboard.promotions.saved" : "dashboard.promotions.created"));
    router.refresh();
    onClose();
  });

  return (
    <>
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="fixed -inset-4 z-50 cursor-default bg-ink/30"
      />
      <div className="fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
        <Shake isShaking={isShaking}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-2xl rounded-md border border-ink/10 bg-paper p-5 shadow-floating"
          >
            <h2 id={titleId} className="font-display text-xl text-ink">
              {t(isEdit ? "dashboard.promotions.dialogEditPromotion" : shippingOnly ? "dashboard.promotions.shipping.dialogCreate" : "dashboard.promotions.dialogCreatePromotion")}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{t("dashboard.promotions.dialogNote")}</p>
            <form className="mt-4 space-y-4" onSubmit={(event) => void onSubmit(event)}>
              <PromotionFields form={form} isBusy={isBusy} shippingOnly={shippingOnly} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="soft" onClick={onClose}>
                  {t("dashboard.promotions.cancel")}
                </Button>
                <Button type="submit" isLoading={isBusy}>
                  {t("dashboard.promotions.save")}
                </Button>
              </div>
            </form>
          </div>
        </Shake>
      </div>
    </>
  );
};

export default PromotionDialog;
