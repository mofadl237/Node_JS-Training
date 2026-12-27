"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { useLinkCode } from "@/hooks/useLinkCode";
import { useUnsubscribeOffersMutation } from "@/store/offerApi";

const Unsubscribe = () => {
  const t = useTranslations("account.offers");
  const code = useLinkCode();
  const [leave, { isSuccess, isLoading, isError }] = useUnsubscribeOffersMutation();
  return (
    <main data-theme="attar" className="mx-auto mt-12 max-w-lg space-y-5 rounded-lg bg-surface p-6 text-ink shadow-rest">
      <h1 className="font-display text-2xl font-bold">{t("unsubscribe")}</h1>
      <p>{t("note")}</p>
      {isSuccess ? <p role="status">{t("left")}</p> : <Button disabled={!code} isLoading={isLoading} onClick={() => code && leave(code)}>{t("unsubscribe")}</Button>}
      {(isError || code === "") && <p role="alert">{t("error")}</p>}
    </main>
  );
};

export default Unsubscribe;
