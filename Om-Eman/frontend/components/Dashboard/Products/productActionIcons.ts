import { Archive, Power, RotateCcw, type LucideIcon } from "lucide-react";
import type { TProductStatusAction } from "@/interface";

const PRODUCT_ACTION_ICONS: Record<TProductStatusAction, LucideIcon> = {
  activate: Power,
  archive: Archive,
  restore: RotateCcw,
};

export default PRODUCT_ACTION_ICONS;
