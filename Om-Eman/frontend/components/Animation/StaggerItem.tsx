"use client";

import { m } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { staggerItem, subtleStaggerItem } from "./staggerVariants";

interface IProps extends Pick<HTMLAttributes<HTMLElement>, "aria-current"> {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
  preserveVisibility?: boolean;
}

export const StaggerItem = ({ children, className, as = "div", preserveVisibility, ...props }: IProps) => {
  const Tag = as === "li" ? m.li : m.div;
  return (
    <Tag className={className} variants={preserveVisibility ? subtleStaggerItem : staggerItem} {...props}>
      {children}
    </Tag>
  );
};
