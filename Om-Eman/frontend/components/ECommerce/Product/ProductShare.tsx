"use client";

import { useState } from "react";
import { Link2, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { SOCIAL_ICONS, WhatsAppBrand } from "@/components/shared/SocialIcon";
import { Button, buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface IProps {
  name: string;
  url: string;
}

const FacebookIcon = SOCIAL_ICONS.facebook;
const socialButton = "size-11 rounded-full p-0 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95";

const ProductShare = ({ name, url }: IProps) => {
  // 1- state
  const t = useTranslations("productDetail.share");
  const [showManualCopy, setShowManualCopy] = useState(false);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${name}\n${url}`)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  // 2- handlers
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setShowManualCopy(false);
      toast.success(t("copied"));
    } catch {
      setShowManualCopy(true);
    }
  };

  // 3- render
  return (
    <div role="group" aria-label={t("label")} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="me-1 hidden items-center gap-1.5 text-sm font-semibold text-ink-soft sm:inline-flex">
          <Share2 aria-hidden className="size-4" />{t("label")}
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("whatsapp")}
          title={t("whatsapp")}
          className={cn(buttonVariants({ variant: "whatsapp" }), socialButton)}
        >
          <WhatsAppBrand size={23} />
        </a>
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("facebook")}
          title={t("facebook")}
          className={cn(buttonVariants({ variant: "soft" }), socialButton)}
        >
          <FacebookIcon size={25} />
        </a>
        <Button variant="soft" onClick={handleCopy} className="rounded-full px-4 text-sm motion-safe:hover:-translate-y-0.5">
          <Link2 aria-hidden className="size-4" />{t("copy")}
        </Button>
      </div>
      {showManualCopy && (
        <label className="block space-y-1 text-sm text-ink-soft">
          <span role="status">{t("manual")}</span>
          <input
            readOnly
            dir="ltr"
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="w-full rounded-sm border border-ink/20 bg-paper p-2 text-ink focus-visible:outline-primary"
          />
        </label>
      )}
    </div>
  );
};

export default ProductShare;
