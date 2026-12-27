"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Recitations } from "@/data/gift/remembrance";
import { useKitchenChime } from "@/hooks/useKitchenChime";

type TPlayback = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

export const useGiftAudio = () => {
  const chime = useKitchenChime();
  const player = useRef<HTMLAudioElement | null>(null);
  const started = useRef(false);
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<TPlayback>("idle");
  const playing = state === "playing" || state === "loading";

  useEffect(() => {
    const pauseHidden = () => { if (document.hidden) player.current?.pause(); };
    document.addEventListener("visibilitychange", pauseHidden);
    return () => {
      document.removeEventListener("visibilitychange", pauseHidden);
      player.current?.pause();
      player.current = null;
    };
  }, []);

  const play = (next: number) => {
    started.current = true;
    chime.stop();
    const old = player.current;
    if (index !== next || !old || old.error) {
      old?.pause();
      const audio = new Audio();
      player.current = audio;
      audio.volume = 0.7;
      audio.src = `https://everyayah.com/data/MaherAlMuaiqly128kbps/${Recitations[next].file}.mp3`;
      const update = (value: TPlayback) => { if (player.current === audio) setState(value); };
      audio.onplaying = () => update("playing");
      audio.onpause = () => update(audio.ended ? "ended" : "paused");
      audio.onended = () => update("ended");
      audio.onerror = () => update("error");
      setIndex(next);
    }
    const current = player.current;
    if (!current) return;
    setState("loading");
    void current.play().catch((error: unknown) => {
      if (player.current !== current || (error instanceof DOMException && error.name === "AbortError")) return;
      setState(error instanceof DOMException && error.name === "NotAllowedError" ? "paused" : "error");
    });
  };

  const toggle = () => {
    started.current = true;
    if (chime.enabled) player.current?.pause();
    else play(index);
    chime.toggle();
  };
  const select = (next: number) => {
    if (!chime.enabled) chime.toggle();
    if (index === next && playing) player.current?.pause();
    else play(next);
  };
  const firstGesture = (event: MouseEvent<HTMLElement>) => {
    if (!chime.enabled || started.current || !(event.target instanceof Element)) return;
    if (!event.target.closest("[data-audio-control],a,input,textarea")) play(index);
  };
  const ring = () => {
    if (started.current && !player.current?.paused) return;
    if (state === "ended" || state === "idle" || state === "error") chime.ring();
  };
  return { enabled: chime.enabled, state, index, playing, toggle, select, firstGesture, ring };
};
