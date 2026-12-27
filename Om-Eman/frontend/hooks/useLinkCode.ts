"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const read = () => z.uuid().safeParse(window.location.hash.slice(1)).data ?? "";
export const useLinkCode = () => useSyncExternalStore(subscribe, read, () => null);
