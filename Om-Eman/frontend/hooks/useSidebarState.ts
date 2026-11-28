"use client";

import { useCallback, useState } from "react";

export interface IUseSidebarStateResult {
  isCollapsed: boolean;
  toggle: () => void;
  collapse: () => void;
  expand: () => void;
}

export const useSidebarState = (): IUseSidebarStateResult => {
  // 1- state
  const [isCollapsed, setIsCollapsed] = useState(false);

  // 2- handlers
  const toggle = useCallback(() => setIsCollapsed((previous) => !previous), []);
  const collapse = useCallback(() => setIsCollapsed(true), []);
  const expand = useCallback(() => setIsCollapsed(false), []);

  // 3- render
  return { isCollapsed, toggle, collapse, expand };
};
