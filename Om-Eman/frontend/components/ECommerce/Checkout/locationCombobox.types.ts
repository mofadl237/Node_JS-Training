import type { IEgyptAddressOption } from "@/interface";

export type TLocationComboItem =
  | { kind: "option"; option: IEgyptAddressOption }
  | { kind: "custom" };
