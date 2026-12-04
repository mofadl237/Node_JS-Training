"use client";

import { memo } from "react";
import { Shake } from "@/components/Animation/Shake";
import {
  FORM_ERROR_ALERT_CLASS,
  FORM_HEADER_MOTION_CLASS,
} from "@/components/Dashboard/Products/Form/formControlClass";
import { useTranslations } from "next-intl";
import { usePackageForm } from "@/hooks/usePackageForm";
import type { TPackageForm } from "@/validation/adminPackageForm";
import type { IPackageFormLabels } from "../packageFormLabels";
import PackageFormFieldGroup from "./PackageFormFieldGroup";
import PackageFormFooter from "./PackageFormFooter";
import PackageIdentityFields from "./PackageIdentityFields";
import PackagePriceFields from "./PackagePriceFields";
import PackageSettingsFields from "./PackageSettingsFields";

interface IProps {
  productId: string;
  packageId?: string;
  defaultValues: TPackageForm;
  labels: IPackageFormLabels;
  currency: string;
}

const PackageForm = ({ productId, packageId, defaultValues, labels, currency }: IProps) => {
  const tRoot = useTranslations();
  const { form, errorKey, isBusy, isShaking, submit } = usePackageForm({
    productId,
    packageId,
    defaultValues,
  });
  const backHref = `/dashboard/products/${encodeURIComponent(productId)}/packages`;

  return (
    <Shake isShaking={isShaking}>
      <form onSubmit={submit} noValidate className="space-y-6 rounded-md border border-ink/10 bg-surface p-5 sm:p-6">
        <input type="hidden" {...form.register("productId")} />
        <div className={`space-y-1 ${FORM_HEADER_MOTION_CLASS}`}>
          <h1 className="font-display text-3xl text-ink">{labels.title}</h1>
          <p className="text-ink-soft">{labels.subtitle}</p>
        </div>
        {errorKey ? (
          <p role="alert" className={FORM_ERROR_ALERT_CLASS}>
            {tRoot(errorKey)}
          </p>
        ) : null}
        <PackageFormFieldGroup title={labels.sections.identity}>
          <PackageIdentityFields form={form} isBusy={isBusy} labels={labels} />
        </PackageFormFieldGroup>
        <PackageFormFieldGroup title={labels.sections.pricing}>
          <PackagePriceFields form={form} isBusy={isBusy} labels={labels} currency={currency} />
        </PackageFormFieldGroup>
        <PackageFormFieldGroup title={labels.sections.visibility}>
          <PackageSettingsFields form={form} isBusy={isBusy} labels={labels} />
        </PackageFormFieldGroup>
        <PackageFormFooter href={backHref} submit={labels.submit} cancel={labels.cancel} isBusy={isBusy} />
      </form>
    </Shake>
  );
};

export default memo(PackageForm);
