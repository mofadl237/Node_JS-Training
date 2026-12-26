import { memo } from "react";
import { Mail, Phone, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { ACCOUNT_MUTED_CARD_CLASS } from "@/components/ECommerce/Account/accountStyles";
import type { IStoreCustomer } from "@/interface";
import { cn } from "@/lib/utils";

interface IProps {
  customer: IStoreCustomer;
}

const AccountProfileDetails = ({ customer }: IProps) => {
  // 1- state
  const t = useTranslations("account.profile");
  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ");
  const fields = [
    { label: "name", value: name, icon: UserRound },
    { label: "email", value: customer.email, icon: Mail },
    { label: "phone", value: customer.phone, icon: Phone },
  ];

  // 3- render
  return (
    <dl className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
      {fields.map(({ label, value, icon: Icon }) => value && (
        <div key={label} className={cn(ACCOUNT_MUTED_CARD_CLASS, "animate-fade-up min-w-0")}>
          <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
            <Icon aria-hidden className="size-3.5 text-primary" />{t(label)}
          </dt>
          <dd className="mt-1 font-semibold text-ink [overflow-wrap:anywhere]"><bdi>{value}</bdi></dd>
        </div>
      ))}
    </dl>
  );
};

export default memo(AccountProfileDetails);
