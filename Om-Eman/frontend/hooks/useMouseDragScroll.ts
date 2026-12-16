"use client";

import { useEffect, type RefObject } from "react";

export const useMouseDragScroll = (ref: RefObject<HTMLDivElement | null>) => {
  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    let origin: { x: number; left: number } | null = null;
    let dragged = false;

    const start = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragged = false;
      origin = { x: event.clientX, left: track.scrollLeft };
    };
    const move = (event: PointerEvent) => {
      if (!origin || event.pointerType !== "mouse" || track.scrollWidth <= track.clientWidth) return;
      const distance = event.clientX - origin.x;
      if (!dragged && Math.abs(distance) < 6) return;
      if (!dragged) {
        dragged = true;
        track.setPointerCapture(event.pointerId);
        track.style.scrollSnapType = "none";
      }
      track.scrollLeft = origin.left - distance;
    };
    const end = () => {
      origin = null;
      track.style.removeProperty("scroll-snap-type");
    };
    const blockClick = (event: MouseEvent) => {
      if (!dragged || event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
      dragged = false;
    };
    const blockNativeDrag = (event: DragEvent) => event.preventDefault();
    track.addEventListener("dragstart", blockNativeDrag);
    track.addEventListener("pointerdown", start);
    track.addEventListener("pointermove", move);
    track.addEventListener("click", blockClick, true);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      track.removeEventListener("dragstart", blockNativeDrag);
      track.removeEventListener("pointerdown", start);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("click", blockClick, true);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [ref]);
};
