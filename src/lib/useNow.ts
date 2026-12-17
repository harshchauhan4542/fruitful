"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Current month (1–12) in the visitor's own time zone; null during server rendering. */
export function useCurrentMonth(): number | null {
  return useSyncExternalStore(
    noop,
    () => new Date().getMonth() + 1,
    () => null,
  );
}

/** Today's local date as "YYYY-MM-DD" (a stable string snapshot); null during server rendering. */
export function useToday(): string | null {
  return useSyncExternalStore(
    noop,
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },
    () => null,
  );
}
