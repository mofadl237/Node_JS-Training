"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { CheckCircle2, MapPin, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCheckoutAddressesQuery } from "@/store/checkoutApi";
import type { TCheckoutForm } from "@/validation/checkout";
import type { TSavedAddress } from "@/validation/checkoutAddresses";
import type { IStoreCustomer } from "@/interface/customerAuth";
import AddressSummary from "../AddressSummary";
import CheckoutContact from "./CheckoutContact";
import CheckoutAddressMainFields from "./CheckoutAddressMainFields";
import CheckoutAddressOptionalFields from "./CheckoutAddressOptionalFields";
import CheckoutEmail from "./CheckoutEmail";

interface IProps { customer: IStoreCustomer; form: UseFormReturn<TCheckoutForm> }

export default function CheckoutAddresses({ customer, form }: IProps) {
  const t = useTranslations("checkout");
  const { currentData: rows, isLoading, isError, refetch } = useCheckoutAddressesQuery(customer.id);
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [choice, setChoice] = useState(0);
  const applied = useRef(false);
  const fill = useCallback((row?: TSavedAddress) => {
    form.setValue("address", { governorate: "", city: "", street: "", district: "", building: "", floor: "",
      landmark: "", centerId: "", villageId: "", ...row?.address });
    form.clearErrors("address");
  }, [form]);
  useEffect(() => {
    if (applied.current || !rows?.length || editing || form.getFieldState("address").isDirty) return;
    applied.current = true;
    fill(rows[0]);
  }, [rows, form, fill, editing]);

  const current = rows?.[choice];
  const fallback = rows?.find(row => row.phone || row.recipientName);
  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ").trim() || current?.recipientName || fallback?.recipientName || "";
  const phone = customer.phone || current?.phone || fallback?.phone || "";
  const manual = !current || editing || !!form.formState.errors.address;
  const select = (index: number) => {
    fill(rows?.[index]);
    setChoice(index);
    setEditing(false);
    setExpanded(false);
  };

  if (isLoading) return <Skeleton className="h-36 rounded-2xl" />;
  return <div className="space-y-4">
    <CheckoutContact form={form} name={name} phone={phone} />
    {isError && <Button type="button" variant="soft" onClick={() => refetch()}>{t("retryAddresses")}</Button>}
    {current && rows && <section className="space-y-3 rounded-2xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold"><MapPin size={18} aria-hidden />{t(manual ? "deliveryLocation" : "savedAddress")}</h3>
        {manual ? <Button type="button" size="sm" variant="soft" onClick={() => select(choice)}>{t("backToSaved")}</Button> :
          <Button type="button" size="sm" variant="soft" className="rounded-full" onClick={() => { fill(); setEditing(true); setExpanded(false); }}>
            <Plus size={16} aria-hidden />{t("anotherAddress")}
          </Button>}
      </div>
      {!manual && <>
        <div className="flex items-start gap-3 rounded-xl bg-surface p-4 shadow-rest motion-safe:animate-page-in" key={choice}>
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <AddressSummary row={current} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden />{t("editAddress")}</Button>
          {rows.length > 1 && <Button type="button" size="sm" variant="soft" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {t(expanded ? "hideAddresses" : "chooseSaved")}
          </Button>}
        </div>
        {expanded && <div className="grid max-h-64 gap-2 overflow-y-auto motion-safe:animate-page-in sm:grid-cols-2">
          {rows.map((row, i) => i !== choice && <button key={i} type="button" onClick={() => select(i)}
            className="rounded-xl border border-ink/10 bg-surface p-3 transition hover:border-primary"><AddressSummary row={row} /></button>)}
        </div>}
      </>}
    </section>}
    {manual && <div className="grid gap-4 motion-safe:animate-page-in sm:grid-cols-2">
      <CheckoutAddressMainFields form={form} />
      <CheckoutAddressOptionalFields form={form} />
    </div>}
    <CheckoutEmail form={form} customer={customer} />
  </div>;
}
