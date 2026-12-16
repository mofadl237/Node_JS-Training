"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useMouseDragScroll } from "./useMouseDragScroll";

const closestIndex = (positions: number[], left: number) => positions.reduce(
  (best, value, index) => Math.abs(value - left) < Math.abs(positions[best] - left) ? index : best, 0,
);

export const useStoreCarousel = (interval: number, rtl: boolean, count: number) => {
  const trackRef = useRef<HTMLDivElement>(null);
  useMouseDragScroll(trackRef);
  const positions = useRef([0]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  const goTo = useCallback((index: number) => {
    const stops = positions.current;
    const next = (index + stops.length) % stops.length;
    trackRef.current?.scrollTo({
      left: stops[next] * (rtl ? -1 : 1),
      behavior: reduced ? "instant" : "smooth",
    });
  }, [reduced, rtl]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const sync = () => setPage(closestIndex(positions.current, Math.abs(track.scrollLeft)));
    const resize = new ResizeObserver(() => {
      const max = track.scrollWidth - track.clientWidth;
      const start = track.firstElementChild?.getBoundingClientRect().left ?? 0;
      const stops = [0];
      for (const slide of track.children) {
        const left = Math.min(max, Math.abs(slide.getBoundingClientRect().left - start));
        if (left > stops[stops.length - 1] + 1) stops.push(left);
      }
      positions.current = stops;
      setPages(stops.length);
      sync();
    });
    resize.observe(track);
    track.addEventListener("scroll", sync, { passive: true });
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", sync);
    };
  }, [count]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced || paused || pages < 2) return;
    let visible = false;
    let held = false;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden || held) return;
      timer = window.setTimeout(() => {
        const hovered = window.matchMedia("(hover: hover)").matches && track.matches(":hover");
        if (!hovered && !track.matches(":focus-within") && !document.querySelector('[aria-modal="true"]')) {
          goTo(closestIndex(positions.current, Math.abs(track.scrollLeft)) + 1);
        }
        schedule();
      }, interval);
    };
    const hold = () => { held = true; schedule(); };
    const release = () => { held = false; schedule(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.3;
      schedule();
    }, { threshold: 0.3 });
    observer.observe(track);
    track.addEventListener("pointerdown", hold);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    track.addEventListener("scroll", schedule, { passive: true });
    track.addEventListener("pointerleave", schedule);
    track.addEventListener("focusout", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      track.removeEventListener("pointerdown", hold);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      track.removeEventListener("scroll", schedule);
      track.removeEventListener("pointerleave", schedule);
      track.removeEventListener("focusout", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [goTo, interval, pages, paused, reduced]);

  return { trackRef, page, pages, goTo, paused, reduced, toggle: () => setPaused((value) => !value) };
};
