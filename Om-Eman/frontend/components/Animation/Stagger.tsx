"use client";

import { m, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { staggerContainer } from "./staggerVariants";

interface IProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "ol";
}

export const Stagger = ({ children, className, as = "div" }: IProps) => {
  // 1- state
  const isReducedMotion = useReducedMotion();
  const Tag = as === "ol" ? m.ol : m.div;

  // 3- render
  return (
    <Tag className={className} variants={staggerContainer}
      initial={isReducedMotion ? false : "hidden"} whileInView={isReducedMotion ? undefined : "visible"}
      viewport={{ once: true }}>
      {children}
    </Tag>
  );
};
