"use client";

import { useEffect, useRef, useState } from "react";

export const useKitchenChime = () => {
  const [enabled, setEnabled] = useState(true);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => () => { void audio.current?.close(); }, []);
  const play = () => {
    if (typeof AudioContext === "undefined") return;
    try { audio.current ??= new AudioContext(); } catch { setEnabled(false); return; }
    const ctx = audio.current;
    void ctx.resume().catch(() => setEnabled(false));
    [523, 659, 784].forEach((note, index) => {
      const oscillator = ctx.createOscillator();
      const volume = ctx.createGain();
      const at = ctx.currentTime + index * 0.075;
      oscillator.frequency.value = note;
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(0.055, at + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.34);
      oscillator.connect(volume).connect(ctx.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.36);
    });
  };
  const stop = () => {
    void audio.current?.close();
    audio.current = null;
  };
  const toggle = () => {
    if (enabled) stop();
    setEnabled(!enabled);
  };
  return { enabled, toggle, stop, ring: () => { if (enabled) play(); } };
};
