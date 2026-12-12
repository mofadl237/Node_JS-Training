import { EMPTY_SELECTORS, type IIncentiveFormValues } from "@/lib/commerceSettings/formTypes";

export const blank: IIncentiveFormValues = {
  enabled: false,
  type: "",
  value: "",
  minOrderSubtotal: "",
  maxDiscountAmount: "",
  startsAt: "",
  endsAt: "",
  ...EMPTY_SELECTORS,
};

export const enabled = (
  extra: Partial<IIncentiveFormValues> = {},
): IIncentiveFormValues => ({
  ...blank,
  enabled: true,
  type: "PERCENTAGE",
  value: "10",
  ...extra,
});

export const format = (iso: string) => iso;

export { EMPTY_SELECTORS };
