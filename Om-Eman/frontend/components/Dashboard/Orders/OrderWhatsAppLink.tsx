import { WhatsAppBrand } from "@/components/shared/SocialIcon";
import { buttonVariants } from "@/components/ui/Button";
import type { IOrderSummary, TOrderContactItem } from "@/interface/dashboardOrder";
import type { TLocale } from "@/lib/locale";
import { getOrderWhatsAppMessage } from "@/lib/orderWhatsAppMessage";

interface IProps {
  locale: TLocale;
  phone: string | null;
  order: Pick<IOrderSummary, "orderNumber" | "grandTotal" | "paymentStatus" | "status">;
  items?: readonly TOrderContactItem[];
}

const OrderWhatsAppLink = async (props: IProps) => {
  const action = await getOrderWhatsAppMessage(props);
  if (!action) return null;
  const { href, label } = action;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
      className={buttonVariants({ variant: "whatsapp", className: "size-11 shrink-0 p-0" })}>
      <WhatsAppBrand size={19} />
    </a>
  );
};

export default OrderWhatsAppLink;
