"use client";

import { useEffect, useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Pencil, UserRound } from "lucide-react";
import { checkoutFormSchema, type TCheckoutForm } from "@/validation/checkout";
import CheckoutAddressRecipientFields from "./CheckoutAddressRecipientFields";

interface IProps { form: UseFormReturn<TCheckoutForm>; name: string; phone: string }

export default function CheckoutContact({ form, name, phone }: IProps) {
  const t = useTranslations("checkout");
  const [editing, setEditing] = useState(false);
  const [recipient, mobile] = useWatch({ control: form.control, name: ["recipientName", "phone"] });
  const { errors } = form.formState;
  const showName = editing || !checkoutFormSchema.shape.recipientName.safeParse(name).success || !!errors.recipientName;
  const showPhone = editing || !checkoutFormSchema.shape.phone.safeParse(phone).success || !!errors.phone;
  useEffect(() => {
    if (name && !form.getFieldState("recipientName").isDirty) form.setValue("recipientName", name);
    if (phone && !form.getFieldState("phone").isDirty) form.setValue("phone", phone);
  }, [form, name, phone]);

  return <div className="space-y-3">
    <div className="flex items-center gap-3 text-sm">
      <UserRound aria-hidden className="size-5 shrink-0 text-primary" />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <strong className="break-words">{recipient || name || t("recipientName")}</strong>
        <bdi dir="ltr" className="text-ink-soft">{mobile || phone}</bdi>
      </div>
      <button type="button" className="flex min-h-10 items-center gap-1 font-semibold text-primary hover:underline"
        onClick={() => setEditing(!editing)} aria-expanded={editing}>
        <Pencil size={14} aria-hidden />{t(editing ? "doneEditing" : "editContact")}
      </button>
    </div>
    {(showName || showPhone) && <div className="grid gap-3 motion-safe:animate-page-in sm:grid-cols-2">
      <CheckoutAddressRecipientFields form={form} showName={showName} showPhone={showPhone} />
    </div>}
  </div>;
}
