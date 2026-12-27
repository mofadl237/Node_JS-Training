import { HeartHandshake, ReceiptText, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { TGift } from "@/validation/gift";

const GiftClosing = ({ name, ordinal }: Pick<TGift, "name" | "ordinal">) => {
  const t = useTranslations("gift");
  return (
    <footer className="gift-rise space-y-4 rounded-lg border border-accent/30 bg-linear-to-br from-card-2 via-surface to-card-1 px-5 py-8 text-center shadow-rest sm:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary text-on-primary shadow-rest">
        <HeartHandshake aria-hidden className="size-8" />
      </span>
      <h2 className="font-display text-2xl leading-relaxed font-bold text-balance text-primary sm:text-3xl">
        {name ? t("closing.personal", { name }) : t("closing.title")}
      </h2>
      <p className="mx-auto max-w-lg text-pretty leading-8">{t("closing.trust")}</p>
      <p className="font-semibold text-primary">{t("closing.next", { count: ordinal ?? 0 })}</p>
      <p className="text-sm text-ink-soft">{t("signoff")}</p>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        <Link href="/products" className={buttonVariants({ className: "rounded-full px-5" })}><ShoppingBag aria-hidden size={17} />{t("shop")}</Link>
        <Button variant="soft" className="rounded-full px-5" onClick={() => document.getElementById("gift-receipt")?.scrollIntoView({ block: "start" })}>
          <ReceiptText aria-hidden size={17} />{t("receipt.title")}
        </Button>
      </div>
    </footer>
  );
};

export default GiftClosing;
