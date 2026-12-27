"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { requestAdmin } from "@/lib/adminClientFetch";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";
import { memberSchema, newMemberSchema } from "@/validation/adminOperations";

export const useCreateEmployee = (refresh: () => void) => {
  const t = useTranslations("dashboard.operations");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = newMemberSchema.safeParse({
      ...Object.fromEntries(data), phone: normalizeArabicDigits(String(data.get("phone") ?? "")).replace(/[\s()-]/g, "") || undefined,
    });
    if (!parsed.success) { setError(t("employees.invalid")); return; }
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await requestAdmin({ url: "/api/admin/operations/team", method: "POST", body: parsed.data, schema: memberSchema });
      if ("error" in result) {
        setError(t(result.error.code === "EMAIL_ALREADY_REGISTERED" ? "employees.duplicate" : "failed"));
        return;
      }
      form.reset();
      toast.success(t("employees.created"));
      refresh();
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return { busy, submit, error };
};
