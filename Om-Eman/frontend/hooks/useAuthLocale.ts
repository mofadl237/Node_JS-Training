"use client";

import { useLocale } from "next-intl";
import { isLocale, type TLocale } from "@/lib/locale";

export const useAuthLocale = (): TLocale | undefined => {
  const locale = useLocale();
  return isLocale(locale) ? locale : undefined;
};
