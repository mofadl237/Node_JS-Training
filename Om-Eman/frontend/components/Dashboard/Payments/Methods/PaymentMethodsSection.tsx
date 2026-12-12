import { getTranslations, setRequestLocale } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { getAdminOnlinePaymentDestinations } from "@/lib/server/adminMerchantSettingsQueries";
import { requireEmployee } from "@/lib/server/requireEmployee";
import { onlinePaymentDestinationsSchema } from "@/validation/onlinePayment";
import PaymentMethodsManager from "./PaymentMethodsManager";

interface IProps {
  params: Promise<{ locale: string }>;
}

const PaymentMethodsSection = async ({ params }: IProps) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const [employee, t] = await Promise.all([
    requireEmployee(), getTranslations({ locale: safeLocale, namespace: "dashboard.paymentDestinations" }),
  ]);
  if (employee.role !== "OWNER") return <ErrorState title={t("title")} body={t("ownerOnly")} />;
  const result = await getAdminOnlinePaymentDestinations();
  const parsed = onlinePaymentDestinationsSchema.safeParse(result.ok ? result.data.value : undefined);
  const back = <Link href="/dashboard/payments" className={buttonVariants({ variant: "soft" })}>{t("back")}</Link>;
  if (!parsed.success) return <ErrorState title={t("title")} body={t("loadFailed")} action={back} />;

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        {back}
        <h1 className="font-display text-3xl text-ink">{t("title")}</h1>
        <p className="text-ink-soft">{t("description")}</p>
        {result.ok && result.data.status === "INVALID" ? <p role="alert" className="text-danger">{t("invalidStored")}</p> : null}
      </header>
      <PaymentMethodsManager initialMethods={parsed.data.methods} />
    </div>
  );
};

export default PaymentMethodsSection;
