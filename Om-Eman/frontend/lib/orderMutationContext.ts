import { createContext } from "react";

export interface IOrderSuccessAction {
  label: string;
  href: string;
}

interface IOrderMutationContext {
  isBusy: boolean;
  run: (
    execute: () => Promise<unknown>,
    successMessage: string,
    onError: (message: string) => void,
    showSuccessPulse?: boolean,
    successAction?: IOrderSuccessAction,
  ) => Promise<boolean>;
}

export const OrderMutationContext = createContext<IOrderMutationContext | null>(null);
