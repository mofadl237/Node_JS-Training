"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useGetCustomerProfileQuery } from "@/store/authApi";
import { useSetOfferPreferenceMutation } from "@/store/offerApi";

const OfferPreference = ({ enabled }: { enabled: boolean }) => {
  const t = useTranslations("account.offers");
  const { refetch, isFetching } = useGetCustomerProfileQuery();
  const [setPreference, { isLoading }] = useSetOfferPreferenceMutation();
  const change = async () => {
    try {
      const value = await setPreference(!enabled).unwrap();
      void refetch();
      toast.success(t(value ? "joined" : "left"));
    } catch { toast.error(t("error")); }
  };
  return (
    <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-md bg-surface p-3 text-sm leading-6">
      <input type="checkbox" checked={enabled} disabled={isFetching || isLoading} onChange={change} className="mt-1 size-4 shrink-0 accent-primary" />
      {t("join")}
    </label>
  );
};

export default OfferPreference;
