import { useTranslations } from "next-intl";
import { CheckCheck, Clock3 } from "lucide-react";

const GiftConversation = () => {
  const t = useTranslations("gift");
  return (
    <div className="space-y-4">
      <p className="mx-auto flex max-w-lg items-start justify-center gap-2 text-center leading-8 text-pretty text-ink-soft">
        <Clock3 aria-hidden className="mt-1.5 size-5 shrink-0 text-accent" />{t("question")}
      </p>
      <div className="rounded-lg border border-primary/10 bg-card-2/60 p-4 sm:p-6">
        <h2 className="gift-bubble flex w-fit max-w-[95%] items-end gap-3 rounded-lg rounded-ss-sm bg-primary px-4 py-3 font-display text-2xl font-bold text-on-primary shadow-rest sm:text-3xl">
          {t("dinner")}<CheckCheck aria-hidden className="size-4 shrink-0" />
        </h2>
        <p className="gift-bubble ms-auto mt-3 w-fit max-w-[85%] rounded-lg rounded-se-sm bg-surface px-4 py-3 text-lg font-semibold shadow-rest [animation-delay:160ms]">{t("answer")}</p>
        <p className="gift-bubble mt-3 w-fit max-w-[95%] rounded-lg rounded-ss-sm bg-surface px-4 py-3 leading-7 shadow-rest [animation-delay:320ms]">{t("punchline")}</p>
      </div>
      <p className="mx-auto max-w-lg text-center text-pretty leading-8 text-ink-soft">{t("intro")}</p>
    </div>
  );
};

export default GiftConversation;
