"use client";

import { useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { Shake } from "@/components/Animation/Shake";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";

interface IProps {
  id: string;
  error: string;
}

const OrderActionFieldError = ({ id, error }: IProps) => {
  // 1- state
  const t = useTranslations();
  const isReducedMotion = useReducedMotion();

  // 3- render
  return (
    <Shake key={error} isShaking={!isReducedMotion}>
      <FormFieldError id={id} message={t(error)} />
    </Shake>
  );
};

export default OrderActionFieldError;
