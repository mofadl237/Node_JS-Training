"use client";

import { useCallback, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import type { ICheckoutResult } from "@/interface";
import { saveOrderReceipt } from "@/lib/orderReceipt";
import { CHECKOUT_SUCCESS_HREF } from "@/lib/routes";

interface ICompletedCheckout {
  order: ICheckoutResult;
  savedInSession: boolean;
}

export const useCheckoutCompletion = () => {
  const router = useRouter();
  const [completed, setCompleted] = useState<ICompletedCheckout | null>(null);

  const onOrderPlaced = useCallback((order: ICheckoutResult) => {
    try {
      saveOrderReceipt(order);
    } catch {
      setCompleted({ order, savedInSession: false });
      return;
    }

    setCompleted({ order, savedInSession: true });
    router.replace(CHECKOUT_SUCCESS_HREF);
  }, [router]);

  return { completed, onOrderPlaced };
};
