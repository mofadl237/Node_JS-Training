"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { m, AnimatePresence, useReducedMotion } from "motion/react";
import { Mail, CheckCircle2, Loader2, ArrowLeft, Sparkles, Gift, Bell, BadgePercent } from "lucide-react";
import { subscribeNewsletter } from "@/lib/subscribeNewsletter";
import { EASE_OUT } from "@/lib/motion";

type TStatus = "idle" | "loading" | "success" | "error";

const float = (reduce: boolean | null, y: number, x: number, duration: number, delay: number) =>
  reduce
    ? {}
    : {
        animate: { y: [0, y, 0], x: [0, x, 0], rotate: [0, y > 0 ? 6 : -6, 0] },
        transition: { duration, repeat: Infinity, ease: "easeInOut" as const, delay },
      };

export const NewsletterSection = () => {
  const t = useTranslations("home.newsletter");
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [status, setStatus] = useState<TStatus>("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!value || status === "loading") return;
    setStatus("loading");
    setMessage("");
    const result = await subscribeNewsletter(value, code);
    setMessage(t(result));
    if (result === "pin" || result === "reused") {
      setCode("");
      setStatus("idle");
    } else if (result === "success") {
      setStatus("success");
      setEmail("");
    } else {
      setStatus("error");
    }
  };

  const perks = [
    { icon: BadgePercent, text: t("perk1") },
    { icon: Bell, text: t("perk2") },
    { icon: Gift, text: t("perk3") },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4" aria-labelledby="newsletter-title">
      <m.div
        initial={reduce ? false : { opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
        className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-[#fffaf2] via-surface to-primary/[0.06] shadow-rest"
      >
        <m.span aria-hidden className="pointer-events-none absolute -top-16 -end-10 size-56 rounded-full bg-accent/25 blur-3xl" {...float(reduce, -14, 10, 7, 0)} />
        <m.span aria-hidden className="pointer-events-none absolute -bottom-16 start-1/4 size-60 rounded-full bg-primary/12 blur-3xl" {...float(reduce, 12, -8, 8, 1)} />
        <m.span aria-hidden className="pointer-events-none absolute top-10 start-8 size-24 rounded-full bg-accent/15 blur-2xl" {...float(reduce, 8, 10, 5.5, 0.6)} />

        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.45] [background-image:radial-gradient(circle_at_1px_1px,color-mix(in_srgb,var(--color-accent)_22%,transparent)_1px,transparent_0)] [background-size:24px_24px]" />
        <span aria-hidden className="pointer-events-none absolute -start-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-accent/20" />
        <span aria-hidden className="pointer-events-none absolute -start-16 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-primary/10" />

        <m.div
          aria-hidden
          className="pointer-events-none absolute end-6 top-6 hidden text-accent/25 sm:block"
          {...(reduce ? {} : { animate: { rotate: 360 }, transition: { duration: 28, repeat: Infinity, ease: "linear" } })}
        >
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 10" />
            <circle cx="60" cy="60" r="34" stroke="currentColor" strokeWidth="1" />
          </svg>
        </m.div>

        <div className="relative grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-12 md:grid-cols-[1.1fr_0.95fr] md:gap-12">
          <div className="text-center md:text-start">
            <m.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.05 }}
              className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent shadow-sm"
            >
              <m.span {...(reduce ? {} : { animate: { rotate: [0, 14, -10, 0] }, transition: { duration: 1.8, repeat: Infinity, repeatDelay: 2.2, ease: "easeInOut" } })} className="inline-flex">
                <Sparkles className="size-4" aria-hidden />
              </m.span>
              <span>{t("eyebrow")}</span>
            </m.div>

            <m.h2
              id="newsletter-title"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 }}
              className="mt-5 font-display text-3xl leading-tight text-ink sm:text-4xl lg:text-[2.75rem]"
            >
              {t("title")}
              <m.span
                aria-hidden
                className="ms-2 inline-block text-accent"
                {...(reduce ? {} : { animate: { y: [0, -5, 0] }, transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } })}
              >
                ✦
              </m.span>
            </m.h2>

            <m.p
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: EASE_OUT, delay: 0.18 }}
              className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-soft md:mx-0"
            >
              {t("subtitle")}
            </m.p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              {perks.map((perk, i) => {
                const Icon = perk.icon;
                return (
                  <m.span
                    key={perk.text}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.24 + i * 0.08 }}
                    className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper/70 px-3 py-2 text-xs font-semibold text-ink-soft shadow-sm"
                  >
                    <Icon className="size-3.5 text-primary" aria-hidden />
                    {perk.text}
                  </m.span>
                );
              })}
            </div>
          </div>

          <m.div
            initial={reduce ? false : { opacity: 0, x: 22, scale: 0.98 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.14 }}
            className="relative"
          >
            <div aria-hidden className="absolute -inset-1 rounded-[1.35rem] bg-gradient-to-br from-accent/30 via-transparent to-primary/20 blur-sm" />
            <div className="relative rounded-2xl border border-ink/10 bg-paper/90 p-5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] backdrop-blur-md sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm">
                  <Mail className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{t("label")}</p>
                  <p className="text-xs text-ink-soft">{t("note")}</p>
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {status === "success" ? (
                  <m.div
                    key="success"
                    initial={reduce ? false : { opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.4, ease: EASE_OUT }}
                    className="flex min-h-[148px] flex-col items-center justify-center gap-3 rounded-xl bg-primary/[0.05] px-4 py-6 text-center"
                    role="status"
                    aria-live="polite"
                  >
                    <m.span
                      initial={reduce ? false : { scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.05 }}
                      className="relative inline-flex size-16 items-center justify-center rounded-full bg-primary/12 text-primary"
                    >
                      <span aria-hidden className="absolute inset-0 rounded-full bg-primary/10 animate-ping motion-reduce:hidden" />
                      <CheckCircle2 className="relative size-9" />
                    </m.span>
                    <p className="text-lg font-bold text-ink">{message}</p>
                    <p className="text-sm text-ink-soft">{t("successSub")}</p>
                  </m.div>
                ) : (
                  <m.form
                    key="form"
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={onSubmit}
                    className="space-y-3"
                  >
                    <label htmlFor="newsletter-email" className="sr-only">
                      {t("label")}
                    </label>
                    <div className="group relative">
                      <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-4 text-ink-soft/60 transition-colors group-focus-within:text-primary">
                        <Mail className="size-5" aria-hidden />
                      </div>
                      <input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setCode(null);
                          if (status === "error") {
                            setStatus("idle");
                            setMessage("");
                          }
                        }}
                        placeholder={t("placeholder")}
                        className="min-h-13 w-full rounded-xl border border-ink/15 bg-surface/80 ps-11 pe-4 text-sm text-ink outline-none transition-[border-color,box-shadow,background-color] placeholder:text-ink-soft/55 focus:border-primary/45 focus:bg-paper focus:ring-4 focus:ring-primary/10"
                        disabled={status === "loading"}
                      />
                    </div>

                    {code !== null && <label className="grid gap-2 text-sm text-ink motion-safe:animate-page-in">
                      <span role="status">{status === "idle" && message ? message : t("pin")}</span>
                      <input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
                        disabled={status === "loading"} onChange={e => setCode(e.target.value)}
                        className="rounded-xl border border-primary/30 bg-paper p-3 text-center tracking-widest" />
                      <button type="button" disabled={status === "loading"} onClick={() => { setCode(null); setStatus("idle"); setMessage(""); }}>{t("back")}</button>
                    </label>}
                    <m.button
                      type="submit"
                      disabled={status === "loading"}
                      whileTap={reduce ? undefined : { scale: 0.985 }}
                      className="group relative inline-flex min-h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-primary px-6 text-sm font-bold text-on-primary shadow-[0_8px_20px_-8px_color-mix(in_srgb,var(--color-primary)_60%,transparent)] transition-[box-shadow,opacity,filter] hover:brightness-105 hover:shadow-[0_12px_28px_-8px_color-mix(in_srgb,var(--color-primary)_65%,transparent)] disabled:pointer-events-none disabled:opacity-75"
                    >
                      <span aria-hidden className="absolute inset-y-0 -start-1/3 w-1/3 -skew-x-12 bg-white/20 blur-sm transition-[inset-inline-start] duration-700 group-hover:start-[120%] motion-reduce:hidden" />
                      {status === "loading" ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                      ) : (
                        <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1 rtl:rotate-180 ltr:rotate-180 ltr:group-hover:translate-x-1" aria-hidden />
                      )}
                      <span>{status === "loading" ? t("submitting") : t(code === null ? "cta" : "confirm")}</span>
                    </m.button>

                    {status === "error" ? (
                      <m.p initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-red-600" role="status" aria-live="polite">
                        {message}
                      </m.p>
                    ) : null}
                  </m.form>
                )}
              </AnimatePresence>
            </div>
          </m.div>
        </div>
      </m.div>
    </section>
  );
};
