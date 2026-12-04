import { adminProductIdSchema } from "@/validation/adminProduct";
import {
  matchDashboardRoutePattern,
  type TDashboardRouteLabelKey,
} from "./dashboardRoutePatterns";

export interface IDashboardBreadcrumbLabels extends Record<TDashboardRouteLabelKey, string> {
  page: string;
}

export interface IDashboardBreadcrumbItem {
  href: string;
  label: string;
  isLast: boolean;
}

const withLastFlag = (items: Omit<IDashboardBreadcrumbItem, "isLast">[]): IDashboardBreadcrumbItem[] =>
  items.map((item, index) => ({ ...item, isLast: index === items.length - 1 }));

const fromRoutePattern = (
  segments: readonly string[],
  labels: IDashboardBreadcrumbLabels,
): IDashboardBreadcrumbItem[] | null => {
  const pattern = matchDashboardRoutePattern(segments);
  if (!pattern) return null;

  const visible = pattern.segments.flatMap((segment, index) => {
    if (segment.hidden) return [];
    return [
      {
        href: `/${segments.slice(0, index + 1).join("/")}`,
        label: labels[segment.labelKey],
      },
    ];
  });

  return withLastFlag(visible);
};

const fromSegments = (
  segments: readonly string[],
  segmentLabels: ReadonlyMap<string, string>,
  labels: IDashboardBreadcrumbLabels,
): IDashboardBreadcrumbItem[] => {
  const visible = segments
    .map((segment, index) => ({
      segment,
      href: `/${segments.slice(0, index + 1).join("/")}`,
    }))
    .filter(({ segment }) => {
      if (segment === "dashboard" || segmentLabels.has(segment)) return true;
      return !adminProductIdSchema.safeParse(segment).success;
    });

  return withLastFlag(
    visible.map(({ segment, href }) => ({
      href,
      label:
        segment === "dashboard"
          ? labels.home
          : segmentLabels.get(segment) ?? labels.page,
    })),
  );
};

export const buildDashboardBreadcrumbs = (
  pathname: string,
  segmentLabels: ReadonlyMap<string, string>,
  labels: IDashboardBreadcrumbLabels,
): IDashboardBreadcrumbItem[] => {
  const segments = pathname.split("/").filter(Boolean);
  return fromRoutePattern(segments, labels) ?? fromSegments(segments, segmentLabels, labels);
};
