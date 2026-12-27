"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { ICouponRow, IPromotionRow } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  buildCouponCreateBody,
  buildCouponUpdateBody,
  couponToFormValues,
  EMPTY_COUPON_FORM,
} from "@/lib/couponFormValues";
import {
  useCreateCouponMutation,
  useUpdateCouponMutation,
} from "@/store/dashboardCouponEndpoints";
import {
  adminCouponFormSchema,
  type TCouponForm,
} from "@/validation/adminCouponForm";
import CouponFields from "./CouponFields";

interface IProps {
  promotionId: string;
  shippingMode?: IPromotionRow["shippingMode"];
  coupon: ICouponRow | null;
  onClose: () => void;
}

const CouponDialog = ({ promotionId, shippingMode, coupon, onClose }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const titleId = useId();
  const [createCoupon, createState] = useCreateCouponMutation();
  const [updateCoupon, updateState] = useUpdateCouponMutation();
  const [isShaking, setIsShaking] = useState(false);
  const isEdit = Boolean(coupon);
  const isBusy = createState.isLoading || updateState.isLoading;
  const form = useForm<TCouponForm>({
    resolver: zodResolver(adminCouponFormSchema) as Resolver<TCouponForm>,
    defaultValues: coupon ? couponToFormValues(coupon) : EMPTY_COUPON_FORM,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const res =
      isEdit && coupon
        ? await updateCoupon({
            id: coupon.id,
            body: buildCouponUpdateBody(values),
          })
        : await createCoupon(buildCouponCreateBody(promotionId, values));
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
            className="w-full max-w-xl rounded-md border border-ink/10 bg-paper p-5 shadow-floating"
          >
            <h2 id={titleId} className="font-display text-xl text-ink">
              {t(isEdit ? "dashboard.promotions.dialogEditCoupon" : "dashboard.promotions.dialogCreateCoupon")}
            </h2>
            {shippingMode && <p className="mt-2 rounded-md bg-card-2 p-3 text-sm font-semibold">{t(`dashboard.promotions.shipping.${shippingMode}`)}</p>}
            <form className="mt-4 space-y-4" onSubmit={(event) => void onSubmit(event)}>
              <CouponFields form={form} isBusy={isBusy} />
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

export default CouponDialog;
