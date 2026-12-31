"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import CheckoutContent from "@/components/ECommerce/Checkout/CheckoutContent";
import CheckoutState from "@/components/ECommerce/Checkout/CheckoutState";
import CheckoutSkeleton from "@/components/Skelton/CheckoutSkeleton";
import { Button, buttonVariants } from "@/components/ui/Button";
import { useCartToken } from "@/hooks/useCartToken";
import { useStaleCartRecovery } from "@/hooks/useStaleCartRecovery";
import { isApiError } from "@/lib/apiError";
import { resolveCheckoutErrorKey } from "@/lib/checkoutError";
import { useGetCartByTokenQuery } from "@/store/cartApi";
import type { IOnlinePaymentOption } from "@/interface/onlinePayment";
import { useCheckoutCompletion } from "@/hooks/useCheckoutCompletion";
import { useOrderReceipt } from "@/hooks/useOrderReceipt";
import { CHECKOUT_SUCCESS_HREF } from "@/lib/routes";
import OrderSuccess from "./OrderSuccess";

const subscribeNoop = () => () => undefined;
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface IProps {
  onlinePaymentOptions: IOnlinePaymentOption[];
  onlineMinimum: number;
}

const CheckoutSection = ({ onlinePaymentOptions, onlineMinimum }: IProps) => {
  const t = useTranslations();
  const { completed, onOrderPlaced } = useCheckoutCompletion();
  const { receipt } = useOrderReceipt();
  const token = useCartToken();
  const hasHydrated = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot,
  );
  const {
    data: cart,
    error: cartError,
    isLoading: isCartLoading,
    refetch,
  } = useGetCartByTokenQuery(token ?? "", { skip: token === undefined });
  useStaleCartRecovery(cartError, token);

  const isNetworkError = isApiError(cartError) && cartError.status === 0;
  const cartKey =
    cart?.lines.map((line) => `${line.id}:${line.quantity}`).join("|") ?? "";
  const browseAction = (
    <Link href="/products" className={buttonVariants({ size: "sm" })}>
      {t("cart.continueShopping")}
    </Link>
  );
  const emptyState = (
    <CheckoutState
      kind="empty"
      title={t("checkout.emptyTitle")}
      body={t("checkout.emptyBody")}
      action={browseAction}
    />
  );

  let content: ReactNode;
  if (completed) {
    content = <OrderSuccess placedOrder={completed.order} savedInSession={completed.savedInSession} />;
  } else if (!hasHydrated || isCartLoading) {
    content = <CheckoutSkeleton />;
  } else if (!token || cart?.lines.length === 0) {
    content = receipt?.paymentMethod === "ONLINE_TRANSFER" ? (
      <CheckoutState kind="empty" title={t("orderSuccess.pageTitle")} body={t("orderSuccess.onlineMessage")}
        action={<Link href={CHECKOUT_SUCCESS_HREF} className={buttonVariants()}>{t("onlinePayment.openReceipt")}</Link>} />
    ) : emptyState;
  } else if (cartError || !cart) {
    content = (
      <CheckoutState
        kind={isNetworkError ? "network" : "error"}
        title={
          isNetworkError ? t("checkout.networkTitle") : t("checkout.errorTitle")
        }
        body={
          isNetworkError
            ? t("checkout.networkBody")
            : t(resolveCheckoutErrorKey(cartError, "checkout.loadFailed"))
        }
        action={
          <Button size="sm" onClick={() => void refetch()}>
            {t("checkout.retry")}
          </Button>
        }
      />
    );
  } else {
    content = <CheckoutContent key={cartKey} cart={cart} onlineMinimum={onlineMinimum} onlinePaymentOptions={onlinePaymentOptions} onOrderPlaced={onOrderPlaced} />;
  }

  return <div>{content}</div>;
};

export default CheckoutSection;
