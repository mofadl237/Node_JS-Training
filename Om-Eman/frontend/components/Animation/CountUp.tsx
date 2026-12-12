"use client";

import { useEffect, useMemo, useRef } from "react";
import { animate, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface IProps {
  value: number;
  className?: string;
  suffix?: string;
  decimals?: number;
  locale?: string;
  animateOnFirstView?: boolean;
}

export const CountUp = ({ value, className, suffix = "", decimals = 0, locale, animateOnFirstView = false }: IProps) => {
  // 1- state
  const ref = useRef<HTMLSpanElement>(null);
  const wasVisibleAtMount = useRef<boolean | null>(null);
  const hasAnimated = useRef(false);
  const previousValue = useRef(value);
  const motionValue = useMotionValue(0);
  const isInView = useInView(ref, { once: !animateOnFirstView });
  const prefersReducedMotion = useReducedMotion();
  const formatter = useMemo(() => locale ? new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }) : null, [locale, decimals]);

  // 2- handlers
  useEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;

    const format = (input: number) => `${formatter ? formatter.format(input) : input.toFixed(decimals)}${suffix}`;
    const writeFinal = () => {
      motionValue.jump(value);
      element.textContent = format(value);
    };

    if (!animateOnFirstView && wasVisibleAtMount.current === null) {
      wasVisibleAtMount.current = element.getClientRects().length > 0;
    }

    const reducedMotion = prefersReducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const valueChanged = previousValue.current !== value;
    previousValue.current = value;

    const shouldAnimate = animateOnFirstView
      ? isInView && (valueChanged || !hasAnimated.current)
      : valueChanged || (isInView && wasVisibleAtMount.current === false && !hasAnimated.current);

    if (!shouldAnimate || reducedMotion) {
      writeFinal();
      return undefined;
    }

    const from = animateOnFirstView && hasAnimated.current ? motionValue.get() : 0;
    hasAnimated.current = true;
    if (animateOnFirstView && from === value) {
      writeFinal();
      return undefined;
    }
    motionValue.jump(from);
    element.textContent = format(from);
    const controls = animate(motionValue, value, {
      ...(animateOnFirstView
        ? { type: "tween", duration: 0.55, ease: "easeOut" }
        : { type: "spring", stiffness: 300, damping: 24 }),
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = format(latest);
        }
      },
    });
    const spin = animate(
      element,
      animateOnFirstView ? { scale: [0.94, 1], opacity: [0.8, 1] }
        : { rotateX: [-100, 18, 0], rotateZ: [-10, 5, 0], scale: [0.7, 1.15, 1], opacity: [0.3, 1] },
      { duration: 0.55, ease: "easeOut" },
    );

    return () => {
      controls.stop();
      spin.stop();
    };
  }, [value, isInView, motionValue, suffix, decimals, formatter, animateOnFirstView, prefersReducedMotion]);

  // 3- render
  return (
    <span ref={ref} className={cn("inline-block tabular-nums [transform-style:preserve-3d]", className)}>
      {formatter ? formatter.format(value) : value.toFixed(decimals)}
      {suffix}
    </span>
  );
};
