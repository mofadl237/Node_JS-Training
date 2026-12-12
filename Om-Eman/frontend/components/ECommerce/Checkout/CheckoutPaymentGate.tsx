import { getStoreSettings } from "@/lib/server/storeQueries";
import { onlinePaymentOptionsSchema } from "@/validation/onlinePayment";
import CheckoutSection from "./CheckoutSection";

const CheckoutPaymentGate = async () => {
  const settings = await getStoreSettings();
  const options = onlinePaymentOptionsSchema.safeParse(settings.ok ? settings.data.onlinePaymentOptions : undefined);
  return <CheckoutSection onlinePaymentOptions={options.success ? options.data : []} />;
};

export default CheckoutPaymentGate;
