import type { TShipmentCreateForm, TShipmentCreateFormInput } from "@/validation/adminShipmentCreateForm";
import type { TAdminShipmentCreateBody } from "@/validation/adminShipmentActions";

export const initialShipmentForm = (codDefault: string | null, shipping = ""): TShipmentCreateFormInput => ({
  carrierId: "",
  expectedCost: shipping,
  codAmount: codDefault ?? "",
  etaMinDays: "",
  etaMaxDays: "",
  trackingNumber: "",
  notes: "",
});

export const shipmentCreateBodyFromForm = (
  orderId: string,
  isCod: boolean,
  { carrierId, expectedCost, codAmount, etaMinDays, etaMaxDays, trackingNumber, notes }: TShipmentCreateForm,
): TAdminShipmentCreateBody => ({
  orderId,
  carrierId,
  expectedCost,
  ...(isCod && codAmount !== undefined ? { codAmount } : {}),
  etaMinDays,
  etaMaxDays,
  trackingNumber: trackingNumber || undefined,
  notes: notes || undefined,
});
