"use client";

import { useReducedMotion } from "motion/react";
import { Shake } from "@/components/Animation/Shake";

interface IProps {
  message: string;
  revision: number;
}

const OrderActionFeedback = ({ message, revision }: IProps) => {
  // 1- state
  const isReducedMotion = useReducedMotion();

  // 3- render
  return (
    <div role="alert">
      {message ? (
        <Shake key={revision} isShaking={!isReducedMotion} className="mt-3 rounded-sm bg-danger/10 p-3 text-sm text-danger">
          {message}
        </Shake>
      ) : null}
    </div>
  );
};

export default OrderActionFeedback;
