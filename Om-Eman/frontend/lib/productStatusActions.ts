import type { IProductStatusChangeBody, TProductStatus, TProductStatusAction } from "@/interface";

interface IStatusActionRule {
  sources: readonly TProductStatus[];
  body: (now: string) => IProductStatusChangeBody;
}

const RULES: Record<TProductStatusAction, IStatusActionRule> = {
  archive: {
    sources: ["DRAFT", "ACTIVE", "INACTIVE"],
    body: (now) => ({ status: "ARCHIVED", archivedAt: now }),
  },
  restore: {
    sources: ["ARCHIVED"],
    body: () => ({ status: "INACTIVE", archivedAt: null }),
  },
  activate: {
    sources: ["DRAFT", "INACTIVE"],
    body: (now) => ({ status: "ACTIVE", publishedAt: now, archivedAt: null }),
  },
};

export const canRunProductStatusAction = (
  action: TProductStatusAction,
  status: TProductStatus,
): boolean => RULES[action].sources.includes(status);

export const buildProductStatusChangeBody = (
  action: TProductStatusAction,
  now = new Date().toISOString(),
): IProductStatusChangeBody => RULES[action].body(now);
