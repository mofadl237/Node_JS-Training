import { getStoreSettings } from "@/lib/server/storeQueries";
import { onlinePaymentOptionsSchema } from "@/validation/onlinePayment";
import CheckoutSection from "./CheckoutSection";

const CheckoutPaymentGate = async () => {
  const settings = await getStoreSettings();
  const options = onlinePaymentOptionsSchema.safeParse(settings.ok ? settings.data.onlinePaymentOptions : undefined);
  const discount = settings.ok ? settings.data.onlineProductDiscount : null;
  const minimum = discount && Number(discount.discountValue) > 0 ? Number(discount.minOrderSubtotal) : 0;
  return <CheckoutSection onlinePaymentOptions={options.success ? options.data : []} onlineMinimum={minimum} />;
};

export default CheckoutPaymentGate;
