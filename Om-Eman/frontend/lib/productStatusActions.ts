import type { IProductStatusChangeBody, TProductStatus, TProductStatusAction } from "@/interface";

export interface IProductStatusBodyContext {
  now: string;
  publishedAt?: string | null;
}

interface IStatusActionRule {
  sources: readonly TProductStatus[];
  body: (context: IProductStatusBodyContext) => IProductStatusChangeBody;
}

const RULES: Record<TProductStatusAction, IStatusActionRule> = {
  archive: {
    sources: ["DRAFT", "ACTIVE", "INACTIVE"],
    body: ({ now }) => ({ status: "ARCHIVED", archivedAt: now }),
  },
  restore: {
    sources: ["ARCHIVED"],
    body: () => ({ status: "INACTIVE", archivedAt: null }),
  },
  activate: {
    sources: ["DRAFT", "INACTIVE"],
    body: ({ now, publishedAt }) => ({
      status: "ACTIVE",
      publishedAt: publishedAt ?? now,
      archivedAt: null,
    }),
  },
};

export const canRunProductStatusAction = (
  action: TProductStatusAction,
  status: TProductStatus,
): boolean => RULES[action].sources.includes(status);

export const buildProductStatusChangeBody = (
  action: TProductStatusAction,
  context: Partial<IProductStatusBodyContext> = {},
): IProductStatusChangeBody =>
  RULES[action].body({
    now: context.now ?? new Date().toISOString(),
    publishedAt: context.publishedAt,
  });
