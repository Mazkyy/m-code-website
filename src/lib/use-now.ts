"use client";

import { useSyncExternalStore } from "react";

/**
 * Current time rounded to `stepMs`, updated on that cadence. Returns null during
 * SSR/prerender so time-dependent UI renders only in the browser (no hydration mismatch).
 */
export function useNow(stepMs = 30_000): number | null {
  return useSyncExternalStore(
    (notify) => {
      const id = setInterval(notify, Math.min(stepMs, 15_000));
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / stepMs) * stepMs,
    () => null,
  );
}
