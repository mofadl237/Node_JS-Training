"use client";
import { feedback } from "@/lib/storeFeedback";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useFlyToCart } from "@/hooks/useFlyToCart";
import { isStaleCartError } from "@/lib/cartError";
import { bounceCartTarget } from "@/lib/cartFeedback";
import { clearCartToken, readCartToken, writeCartToken } from "@/lib/cartToken";
import { useAddCartItemMutation, useLazyGetOrCreateCartQuery } from "@/store/cartApi";

interface IOptions {
  productPackageId: string | null;
  sourceRef: RefObject<HTMLElement | null>;
  canAdd: boolean;
}

interface IResult {
  addToCart: () => Promise<void>;
  isAdding: boolean;
  isAdded: boolean;
  hasError: boolean;
}

const ADDED_FEEDBACK_MS = 1800;

export const useAddToCart = ({ productPackageId, sourceRef, canAdd }: IOptions): IResult => {
  const t = useTranslations("product");
  const flyToCart = useFlyToCart();
  const [getOrCreateCart] = useLazyGetOrCreateCartQuery();
  const [addCartItem] = useAddCartItemMutation();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const inFlight = useRef(false);
  const addedTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (addedTimer.current !== null) window.clearTimeout(addedTimer.current);
    },
    [],
  );

  const addToCart = useCallback(async () => {
    if (!canAdd || !productPackageId || inFlight.current) return;
    inFlight.current = true;
    setIsAdding(true);
    setHasError(false);

    try {
      const token = readCartToken();
      const create = async () => {
        const { guestToken } = await getOrCreateCart(undefined).unwrap();
        writeCartToken(guestToken);
        return guestToken;
      };
      const add = (guestToken: string) => addCartItem({ guestToken, productPackageId, quantity: 1 }).unwrap();
      try {
        await add(token || await create());
      } catch (error) {
        if (!token || !isStaleCartError(error)) throw error;
        clearCartToken();
        await add(await create());
      }

      setIsAdded(true);
      if (addedTimer.current !== null) window.clearTimeout(addedTimer.current);
      addedTimer.current = window.setTimeout(() => setIsAdded(false), ADDED_FEEDBACK_MS);

      const source = sourceRef.current;
      const arrive = () => { bounceCartTarget(); feedback("cart"); };
      if (source) {
        flyToCart({ source, onStart: () => feedback("fly"), onArrive: arrive });
      } else arrive();
      toast.success(t("addedToCart"));
    } catch {
      setHasError(true);
      toast.error(t("addToCartError"));
    } finally {
      inFlight.current = false;
      setIsAdding(false);
    }
  }, [addCartItem, canAdd, flyToCart, getOrCreateCart, productPackageId, sourceRef, t]);

  return { addToCart, isAdding, isAdded, hasError };
};
