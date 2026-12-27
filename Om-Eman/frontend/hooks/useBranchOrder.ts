"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { isApiError } from "@/lib/apiError";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";
import { useCreateBranchMutation, useQuoteBranchMutation } from "@/store/dashboardBranchEndpoints";
import { branchDraftSchema, type IBranchLine, type TBranchDraft, type TBranchQuote } from "@/validation/adminBranchOrder";

interface IReview { draft: TBranchDraft; quote: TBranchQuote; requestId: string }

export const useBranchOrder = () => {
  const router = useRouter();
  const t = useTranslations("dashboard.branch");
  const [shipping, setShipping] = useState(false);
  const [lines, setLines] = useState<IBranchLine[]>([]);
  const [review, setReview] = useState<IReview | null>(null);
  const [error, setError] = useState("");
  const [getQuote, quoteState] = useQuoteBranchMutation();
  const [create, createState] = useCreateBranchMutation();
  const locked = useRef(false);
  const busy = quoteState.isLoading || createState.isLoading || createState.isSuccess;

  const edit = () => { setReview(null); setError(""); };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked.current || busy) return;
    const form = new FormData(event.currentTarget);
    const field = (key: string) => String(form.get(key) ?? "").trim();
    setError("");
    locked.current = true;
    try {
      if (review) {
        const { draft, quote, requestId } = review;
        const result = await create({
          draft, requestId, collected: form.has("collected"), total: quote.total, prices: quote.lines.map((line) => line.price),
        }).unwrap();
        toast.success(t("saved", { number: result.data.orderNumber }));
        router.push(`/dashboard/orders/${result.data.id}`);
        return;
      }
      const parsed = branchDraftSchema.safeParse({
        fromBranchStock: form.has("fromBranchStock"),
        name: field("name"), phone: normalizeArabicDigits(field("phone")).replace(/[\s()-]/g, ""),
        email: field("email") || undefined,
        items: lines.map(({ pack, quantity }) => ({ productPackageId: pack.id, quantity })),
        delivery: shipping ? {
          kind: "shipping", shipping: normalizeArabicDigits(field("shipping")).replace("٫", "."),
          address: { governorate: field("governorate"), city: field("city"), street: field("street") },
        } : { kind: "pickup" },
      });
      if (!parsed.success) { setError(t("invalid")); return; }
      const { data } = await getQuote(parsed.data).unwrap();
      setReview({ draft: parsed.data, quote: data, requestId: crypto.randomUUID() });
    } catch (cause) {
      const code = isApiError(cause) ? cause.code : "";
      setError(t(code === "STOCK_INSUFFICIENT" ? "insufficient" : code === "QUOTE_STALE" ? "stale" : code === "PACKAGE_NOT_SALEABLE" ? "unavailable" : "error"));
    } finally {
      locked.current = false;
    }
  };
  return { shipping, setShipping, lines, setLines, review, error, busy, edit, submit };
};
