"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { FORM_NOTICE_MOTION_CLASS } from "./formControlClass";

const ProductNotice = () => {
  const t = useTranslations("dashboard.products.form");

  return (
    <p role="note" className={`rounded-md bg-accent/10 p-3 text-sm text-ink ${FORM_NOTICE_MOTION_CLASS}`}>
      {t("notice")}
    </p>
  );
};

export default memo(ProductNotice);
