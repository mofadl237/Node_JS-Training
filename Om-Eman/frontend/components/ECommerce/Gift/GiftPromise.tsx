import { Scale, ShieldCheck, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { WhatsAppBrand } from "@/components/shared/SocialIcon";
import { buttonVariants } from "@/components/ui/Button";
import { OWNER_WHATSAPP_CONTACT } from "@/lib/siteContact";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";

const GiftPromise = ({ name }: { name: string }) => {
  const t = useTranslations("gift");
  const contact = buildCustomerWhatsAppUrl(OWNER_WHATSAPP_CONTACT, t("helpMessage"));

  return (
    <section className="animate-fade-up relative space-y-5 overflow-hidden rounded-lg border border-accent/30 bg-surface p-5 shadow-hover sm:p-7">
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-glow via-accent to-glow" />
      <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
        <ShieldCheck aria-hidden className="size-7 shrink-0" />{name ? t("promiseName", { name }) : t("promiseTitle")}
      </h2>
      <p className="text-base leading-8 text-pretty sm:text-lg">{t("promise")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="gift-rise space-y-2 rounded-md bg-card-2 p-4">
          <h3 className="flex items-center gap-2 font-bold text-primary"><Sprout aria-hidden className="size-5 shrink-0" />{t("colorTitle")}</h3>
          <p className="leading-7">{t("color")}</p>
        </article>
        <article className="gift-rise space-y-2 rounded-md bg-card-1 p-4">
          <h3 className="flex items-center gap-2 font-bold text-primary"><Scale aria-hidden className="size-5 shrink-0" />{t("weightTitle")}</h3>
          <p className="leading-7">{t("weight")}</p>
        </article>
      </div>
      <p className="text-pretty leading-8">{t("rights")}</p>
      {contact && <a href={contact} target="_blank" rel="noopener noreferrer" className={buttonVariants({ className: "min-h-14 w-full flex-wrap rounded-full px-3 shadow-rest motion-safe:hover:-translate-y-0.5" })}>
        <WhatsAppBrand size={22} />{t("help")} <bdi dir="ltr" className="font-bold tabular-nums">{OWNER_WHATSAPP_CONTACT}</bdi>
      </a>}
      <p className="border-t border-dashed border-accent/40 pt-4 text-sm leading-7 text-ink-soft">{t("compare")}</p>
    </section>
  );
};

export default GiftPromise;
