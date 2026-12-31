import { Leaf, MapPin, Package, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import type { IStoreCustomer } from "@/interface";

const sections = [
  { id: "orders", icon: Package, label: "orders.title" },
  { id: "addresses", icon: MapPin, label: "addressesTitle" },
  { id: "profile", icon: UserRound, label: "profile.title" },
] as const;

export default function AccountWelcome({ customer }: { customer: IStoreCustomer }) {
  const t = useTranslations("account");
  const name = customer.firstName?.trim();
  const initials = [name, customer.lastName?.trim()].map(part => part?.[0]).filter(Boolean).join(" ");
  return <header className="relative isolate overflow-hidden rounded-3xl bg-primary p-5 text-on-primary shadow-rest motion-safe:animate-fade-up sm:p-8">
    <Leaf aria-hidden className="pointer-events-none absolute -end-12 -top-16 -z-10 size-72 rotate-12 opacity-10" strokeWidth={1} />
    <div className="flex items-center gap-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-full border border-on-primary/30 bg-on-primary/10 font-display text-xl font-bold sm:size-20 sm:text-2xl">
        {initials || <UserRound aria-hidden />}
      </span>
      <div className="min-w-0 space-y-1">
        <h1 className="font-display text-2xl font-bold leading-snug [overflow-wrap:anywhere] sm:text-4xl">
          {name ? t("welcome", { name }) : t("title")}
        </h1>
        <p className="text-sm leading-relaxed opacity-90 sm:text-base">{t("overview")}</p>
      </div>
    </div>
    <nav aria-label={t("title")} className="mt-5 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
      {sections.map(({ id, icon: Icon, label }) => <a key={id} href={`#account-${id}-panel`}
        className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl bg-on-primary/10 p-2 text-center text-xs font-bold transition hover:bg-on-primary/20 focus-visible:outline-2 motion-safe:hover:-translate-y-0.5 sm:flex-row sm:gap-2 sm:px-5 sm:text-sm">
        <Icon className="size-5" aria-hidden />{t(label)}
      </a>)}
    </nav>
  </header>;
}
