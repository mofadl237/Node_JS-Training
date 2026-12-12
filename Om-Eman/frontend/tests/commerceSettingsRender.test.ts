import { createElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import type { IMerchantSettingState } from "@/interface";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:3002/api";
  process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3001";
});

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ refresh: () => undefined, push: () => undefined }),
  usePathname: () => "/dashboard/commerce-settings",
  Link: "a",
}));

const { default: CommerceSettingsContent } = await import(
  "@/components/Dashboard/CommerceSettings/CommerceSettingsContent"
);
const { ReduxProvider } = await import("@/Providers/ReduxProvider");
const { MotionProvider } = await import("@/components/Animation/MotionProvider");

const state = (
  key: IMerchantSettingState["key"],
  value: unknown,
  status: IMerchantSettingState["status"],
): IMerchantSettingState => ({
  key,
  id: "setting-1",
  status,
  enforcement: "ENFORCED_IN_CHECKOUT",
  value,
  parts: key === "ONLINE_PAYMENT_INCENTIVES" ? { product: "OK", shipping: "DISABLED" } : null,
  configVersion: "2026-12-10T10:00:00.000Z-ab12cd34",
  updatedAt: "2026-12-10T10:00:00.000Z",
});

const configured: IMerchantSettingState[] = [
  state(
    "ONLINE_PAYMENT_INCENTIVES",
    {
      product: { enabled: true, type: "PERCENTAGE", value: "10.0000", categoryIds: ["cat-1"], startsAt: "2026-12-10T10:00:00.000Z" },
      shipping: { enabled: false },
    },
    "OK",
  ),
  state("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: "250.0000" }, "OK"),
  state("PRODUCT_FREE_SHIPPING", { enabled: true, productIds: ["p1"], excludeCategoryIds: ["c9"] }, "OK"),
];

const render = (locale: "ar" | "en", settings: IMerchantSettingState[]) => {
  const errors: unknown[] = [];
  const content = createElement(CommerceSettingsContent, { locale, settings });
  const tree: ReactNode = createElement(NextIntlClientProvider, {
    locale,
    messages: locale === "ar" ? ar : en,
    timeZone: "Africa/Cairo",
    onError: (error: unknown) => errors.push(error),
    ["children"]: createElement(
      ReduxProvider,
      null,
      createElement(MotionProvider, null, content),
    ),
  });
  return { html: renderToString(tree), errors };
};

describe("G6b commerce settings render smoke", () => {
  it("renders every section in English with no missing translation", () => {
    const { html, errors } = render("en", configured);
    expect(errors).toEqual([]);
    expect(html).toContain("Online payment — product discount");
    expect(html).toContain("Online payment — shipping discount");
    expect(html).toContain("Free shipping threshold");
    expect(html).toContain("Product-specific free shipping");
    expect(html).toContain("Enforced in checkout");
    expect(html).toContain("Active window");
    expect(html).toContain("12:00");
    expect(html).not.toMatch(/dashboard\.commerce\./);
  });

  it("renders in Arabic with no missing translation", () => {
    const { html, errors } = render("ar", configured);
    expect(errors).toEqual([]);
    expect(html).toContain("إعدادات التجارة");
    expect(html).toContain("حد الشحن المجاني");
    expect(html).not.toMatch(/dashboard\.commerce\./);
  });

  it("renders the never-configured state without inventing values", () => {
    const { html, errors } = render("en", []);
    expect(errors).toEqual([]);
    expect(html).toContain("Not configured yet");
    expect(html).toContain("Choose a type");
    expect(html).toContain("Nothing selected.");
    expect(html).not.toContain('value="10');
  });
});
