import { useTranslations } from "next-intl";
import { Undo2 } from "lucide-react";
import { WhatsAppBrand } from "@/components/shared/SocialIcon";
import { buttonVariants } from "@/components/ui/Button";
import { WHATSAPP_CONTACT } from "@/lib/siteContact";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface IProps {
  orderNumber: string;
  delivered: boolean;
}

const OrderContact = ({ orderNumber, delivered }: IProps) => {
  // 1- state
  const t = useTranslations("account.orders");
  const contact = buildCustomerWhatsAppUrl(WHATSAPP_CONTACT, t("message", { orderNumber }));
  const returns = buildCustomerWhatsAppUrl(WHATSAPP_CONTACT, t("returnMessage", { orderNumber }));
  const style = cn(buttonVariants({ variant: "soft" }), "rounded-full px-4 text-sm motion-safe:hover:-translate-y-0.5");

  // 3- render
  if (!contact) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <a href={contact} target="_blank" rel="noopener noreferrer" className={cn(style, "bg-whatsapp/15 hover:bg-whatsapp/25")}>
        <WhatsAppBrand size={19} />{t("contact")}
      </a>
      {delivered && returns && (
        <a href={returns} target="_blank" rel="noopener noreferrer" className={style}>
          <Undo2 aria-hidden className="size-4" />{t("return")}
        </a>
      )}
    </div>
  );
};

export default OrderContact;
