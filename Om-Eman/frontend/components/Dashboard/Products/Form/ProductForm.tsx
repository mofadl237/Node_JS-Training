"use client";

import { memo } from "react";
import { Shake } from "@/components/Animation/Shake";
import type { IAdminSubcategory } from "@/interface";
import { useProductForm } from "@/hooks/useProductForm";
import type { TLocale } from "@/lib/locale";
import type { TProductForm } from "@/validation/adminProductForm";
import { FORM_HEADER_MOTION_CLASS } from "./formControlClass";
import ProductFields from "./ProductFields";
import ProductFormFooter from "./ProductFormFooter";
import type { IProductFormLabels } from "./productFormLabels";

interface IProps {
  productId?: string;
  defaultValues: TProductForm;
  subcategories: readonly IAdminSubcategory[];
  locale: TLocale;
  labels: IProductFormLabels;
}

const ProductForm = ({ productId, defaultValues, subcategories, locale, labels }: IProps) => {
  const { form, errorKey, slugErrorKey, isBusy, isShaking, submit } = useProductForm({
    productId,
    defaultValues,
  });

  return (
    <Shake isShaking={isShaking}>
      <form
        onSubmit={submit}
        noValidate
        className="space-y-6 rounded-md border border-ink/10 bg-surface p-5 sm:p-6"
      >
        <div className={`space-y-1 ${FORM_HEADER_MOTION_CLASS}`}>
          <h1 className="font-display text-3xl text-ink">{labels.title}</h1>
          <p className="text-ink-soft">{labels.subtitle}</p>
        </div>
        <ProductFields
          form={form}
          isBusy={isBusy}
          subcategories={subcategories}
          locale={locale}
          labels={labels}
          errorKey={errorKey}
          slugErrorKey={slugErrorKey}
        />
        <ProductFormFooter submit={labels.submit} cancel={labels.cancel} isBusy={isBusy} />
      </form>
    </Shake>
  );
};

export default memo(ProductForm);
