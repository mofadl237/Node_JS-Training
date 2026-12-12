"use client";

import { useEffect } from "react";

const PaymentReviewTarget = () => {
  // 1- state
  useEffect(() => {
    const hash = window.location.hash;
    if (!/^#payment-[\w-]+$/.test(hash)) return;
    const card = document.getElementById(hash.slice(1));
    if (!card) return;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: "start" });
  }, []);

  // 3- render
  return null;
};

export default PaymentReviewTarget;
