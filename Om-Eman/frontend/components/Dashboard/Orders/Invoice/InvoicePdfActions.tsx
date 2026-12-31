"use client";

import { Download, ExternalLink, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { WhatsAppBrand } from "@/components/shared/SocialIcon";
import { Button, buttonVariants } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { useInvoicePdf } from "@/hooks/useInvoicePdf";
import type { IInvoiceView } from "@/interface";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";

interface IProps { invoice: Pick<IInvoiceView, "id" | "invoiceNumber" | "customerName" | "customerPhone">; giftUrl?: string }

const InvoicePdfActions = ({ invoice, giftUrl }: IProps) => {
  const t = useTranslations("dashboard.orders.invoice");
  const message = [t("chatMessage", { number: invoice.invoiceNumber }), giftUrl].filter(Boolean).join("\n");
  const { href, busy, failed, prepare, share, canShare } = useInvoicePdf(invoice.id, invoice.invoiceNumber, message);
  const chat = buildCustomerWhatsAppUrl(invoice.customerPhone, message);
  const download = (
    <a href={href} download className={buttonVariants({ variant: "soft", size: "sm" })}>
      <Download aria-hidden className="size-4" />{t("downloadPdf")}
    </a>
  );
  return (
    <>
      {download}
      <Dialog title={t("manual")} body={`${invoice.customerName} · ${invoice.customerPhone}`} cancelLabel={t("close")}
        onOpen={() => void prepare()} trigger={(props) => (
          <Button {...props} size="sm" variant="whatsapp"><WhatsAppBrand size={18} />{t("manual")}</Button>
        )}>
        <div className="mt-4 space-y-4 text-sm">
          {busy ? <p role="status">{t("preparingPdf")}</p> : failed ? (
            <Button variant="soft" onClick={() => void prepare()}>{t("pdfError")}</Button>
          ) : (
            <>
              {canShare ? (
                <Button variant="whatsapp" onClick={() => void share()}><WhatsAppBrand size={18} />{t("openChat")}</Button>
              ) : chat ? (
                <a href={chat} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "whatsapp", size: "sm" })}>
                  <WhatsAppBrand size={18} />{t("openChat")}
                </a>
              ) : null}
              <p className="text-ink-soft">{t(canShare ? "chooseContact" : "attachFile")}</p>
              <div className="flex flex-wrap gap-2">
                {download}
                {chat && canShare && <a href={chat} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "sm" })}>
                  <ExternalLink aria-hidden className="size-4" />{t("openChatLink")}
                </a>}
              </div>
            </>
          )}
        </div>
      </Dialog>
    </>
  );
};

export default InvoicePdfActions;
