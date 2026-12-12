"use client";

import { useContext, useState } from "react";
import { OrderMutationContext, type IOrderSuccessAction } from "@/lib/orderMutationContext";

interface IFeedback {
  message: string;
  revision: number;
}

export const useOrderActionFeedback = () => {
  const scope = useContext(OrderMutationContext);
  const [feedback, setFeedback] = useState<IFeedback>({ message: "", revision: 0 });
  if (!scope) throw new Error("OrderMutationScope is required");

  const clearFeedback = () => setFeedback((previous) => ({ ...previous, message: "" }));
  const submit = (execute: () => Promise<unknown>, successMessage: string, showSuccessPulse = false, successAction?: IOrderSuccessAction) =>
    scope.run(execute, successMessage, (message) => {
      setFeedback((previous) => ({ message, revision: previous.revision + 1 }));
    }, showSuccessPulse, successAction);

  return { isBusy: scope.isBusy, feedback, clearFeedback, submit };
};
