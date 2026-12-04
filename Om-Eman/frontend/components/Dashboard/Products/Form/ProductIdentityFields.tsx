"use client";

import { memo } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { TProductForm } from "@/validation/adminProductForm";
import { FORM_IDENTITY_MOTION_CLASS } from "./formControlClass";
import ProductDescriptionFields from "./ProductDescriptionFields";
import ProductNameFields from "./ProductNameFields";
import type { IProductFormLabels } from "./productFormLabels";
import ProductSlugField from "./ProductSlugField";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  labels: IProductFormLabels["fields"];
  slugHint: string;
  slugChangeWarning: string;
  isEdit: boolean;
}

const ProductIdentityFields = ({
  form,
  isBusy,
  labels,
  slugHint,
  slugChangeWarning,
  isEdit,
}: IProps) => (
  <div className={`grid gap-4 sm:grid-cols-2 ${FORM_IDENTITY_MOTION_CLASS}`}>
    <ProductNameFields form={form} isBusy={isBusy} labels={labels} />
    <ProductSlugField
      form={form}
      isBusy={isBusy}
      label={labels.slug}
      hint={slugHint}
      changeWarning={slugChangeWarning}
      isEdit={isEdit}
    />
    <ProductDescriptionFields form={form} isBusy={isBusy} labels={labels} />
  </div>
);

export default memo(ProductIdentityFields);
