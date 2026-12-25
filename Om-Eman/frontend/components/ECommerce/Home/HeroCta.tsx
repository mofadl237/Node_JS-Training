import { ArrowRight, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { PRODUCTS_HREF } from "@/lib/routes";
import { cn } from "@/lib/utils";

const HeroCta = () => {
  // 1- state
  const t = useTranslations("home.hero");

  // 3- render
  return (
    <Link
      href={PRODUCTS_HREF}
      className={cn(
        buttonVariants({ size: "lg" }),
        "hero-shop group mt-6 h-15 w-full max-w-72 gap-3 rounded-full bg-(--hero-gold) ps-6 pe-2 text-xl font-bold text-on-accent focus-visible:outline-(--hero-cream) md:w-fit md:max-w-full lg:mt-8 lg:h-17 lg:ps-8 lg:text-2xl",
        "transition-[translate,scale,box-shadow] duration-300 motion-safe:hover:-translate-y-1 motion-safe:active:scale-95 motion-reduce:transition-none",
      )}
    >
      <ShoppingBag aria-hidden className="size-5 shrink-0 lg:size-6" />
      <span className="relative grow text-center whitespace-nowrap">{t("cta")}</span>
      <span className="relative ms-2 grid size-11 shrink-0 place-items-center rounded-full bg-on-accent text-(--hero-gold) lg:ms-5 lg:size-13">
        <ArrowRight
          aria-hidden
          className="size-6 transition-transform duration-300 motion-safe:group-hover:translate-x-1 rtl:rotate-180 rtl:motion-safe:group-hover:-translate-x-1"
        />
      </span>
    </Link>
  );
};

export default HeroCta;
