"use client";

import { useState } from "react";
import { Heart, MessageCircleHeart, PackagePlus, PencilLine } from "lucide-react";
import { useTranslations } from "next-intl";
import { SOCIAL_ICONS, WhatsAppBrand } from "@/components/shared/SocialIcon";
import { buttonVariants } from "@/components/ui/Button";
import { SOCIAL_LINKS, WHATSAPP_CONTACT } from "@/lib/siteContact";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";

const options = [
  { id: "review", icon: Heart }, { id: "improve", icon: PencilLine }, { id: "request", icon: PackagePlus },
] as const;
const Facebook = SOCIAL_ICONS.facebook;
type TChoice = typeof options[number]["id"];

interface IProps { name: string; ring: () => void }

const GiftFeedback = ({ name, ring }: IProps) => {
  const t = useTranslations("gift.feedback");
  const [choice, setChoice] = useState<TChoice>("review");
  const [drafts, setDrafts] = useState<Record<TChoice, string>>({ review: "", improve: "", request: "" });
  const text = [name ? t("greeting", { name }) : t("hello"), t(`${choice}Message`), drafts[choice].trim()].filter(Boolean).join("\n");
  const chat = buildCustomerWhatsAppUrl(WHATSAPP_CONTACT, text);

  return (
    <section className="gift-rise space-y-4 rounded-lg bg-surface p-5 shadow-rest sm:p-7">
      <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
        <MessageCircleHeart aria-hidden className="shrink-0" />{name ? t("personal", { name }) : t("title")}
      </h2>
      <p className="leading-8 text-ink-soft">{t("intro")}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("title")}>
        {options.map(({ id, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={choice === id} onClick={() => { setChoice(id); ring(); }}
            className="group inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-paper px-3 text-sm font-semibold transition-all hover:shadow-rest focus-visible:outline-accent aria-pressed:bg-primary aria-pressed:text-on-primary motion-safe:active:scale-95">
            <Icon aria-hidden className="size-4 transition-transform motion-safe:group-hover:scale-110" />{t(id)}
          </button>
        ))}
      </div>
      <textarea key={choice} rows={3} dir="auto" maxLength={600} aria-label={t(choice)} placeholder={t(`${choice}Hint`)}
        value={drafts[choice]} onChange={(event) => setDrafts({ ...drafts, [choice]: event.target.value })}
        className="animate-fade-up w-full resize-y rounded-md border border-primary/20 bg-paper p-4 leading-7 focus-visible:outline-primary" />
      <div className="grid gap-2 sm:grid-cols-2">
        {chat && <a className={buttonVariants({ variant: "whatsapp", className: "rounded-full px-3" })}
          href={chat} target="_blank" rel="noopener noreferrer"><WhatsAppBrand />{t("whatsapp")}</a>}
        {SOCIAL_LINKS.facebook && <a className={buttonVariants({ variant: "soft", className: "rounded-full px-3" })}
          href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer"><Facebook />{t("facebook")}</a>}
      </div>
      <p className="text-sm leading-6 text-ink-soft">{t("hint")}</p>
    </section>
  );
};

export default GiftFeedback;
