"use client";

import Image from "next/image";
import { useRef } from "react";
import { Copy, Download, Printer, QrCode } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { IOrderView } from "@/interface";
import { Button, buttonVariants } from "@/components/ui/Button";
import { WhatsAppBrand } from "@/components/shared/SocialIcon";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";

interface IProps { gift: NonNullable<IOrderView["gift"]>; phone: string | null; number: string }

const OrderGiftCard = ({ gift, phone, number }: IProps) => {
  const t = useTranslations("dashboard.orderGift");
  const link = useRef<HTMLInputElement>(null);
  const chat = buildCustomerWhatsAppUrl(phone, `${t("message")}\n${gift.url}`);
  const copy = async () => {
    try { await navigator.clipboard.writeText(gift.url); toast.success(t("copied")); }
    catch { link.current?.focus(); link.current?.select(); toast.info(t("copyManually")); }
  };
  const print = () => {
    document.body.setAttribute("data-print-gift", "");
    window.addEventListener("afterprint", () => document.body.removeAttribute("data-print-gift"), { once: true });
    window.print();
  };

  return (
    <section data-theme="attar" className="grid items-center gap-5 rounded-lg border border-accent/30 bg-surface p-5 text-ink shadow-rest sm:grid-cols-[11rem_minmax(0,1fr)]">
      <div data-gift-label className="mx-auto rounded-md bg-paper p-2 text-center">
        <Image src={gift.qr} unoptimized width={156} height={156} alt={t("title")} loading="eager" />
        <p className="mt-1 text-xs font-bold">{t("scan")}</p><bdi className="text-xs">{number}</bdi>
      </div>
      <div className="min-w-0 space-y-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-primary"><QrCode aria-hidden />{t("title")}</h2>
        <input ref={link} aria-label={t("title")} readOnly dir="ltr" className="w-full select-all rounded-sm bg-paper p-3 text-sm" value={gift.url} />
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" size="sm" onClick={copy}><Copy size={15} aria-hidden />{t("copy")}</Button>
          <a className={buttonVariants({ size: "sm" })} download={`Om-Eman-${number}.png`} href={gift.qr}><Download size={15} aria-hidden />{t("download")}</a>
          <Button size="sm" variant="soft" onClick={print}><Printer size={15} aria-hidden />{t("print")}</Button>
          {chat && <a className={buttonVariants({ variant: "whatsapp", size: "sm" })} href={chat} target="_blank" rel="noopener noreferrer"><WhatsAppBrand size={18} />{t("send")}</a>}
          <a href={gift.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "ghost", size: "sm" })}>{t("open")}</a>
        </div>
      </div>
    </section>
  );
};

export default OrderGiftCard;
