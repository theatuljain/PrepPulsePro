"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { TestRef } from "@/types";
import { SAVED, sessionKey, type Session } from "./session";

function subscribe(changed: () => void) {
  window.addEventListener(SAVED, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(SAVED, changed);
    window.removeEventListener("storage", changed);
  };
}

/** The saved test in this browser. undefined while the page is loading, null when there is none. */
export function useSession(ref: TestRef): Session | null | undefined {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(sessionKey(ref));
      } catch {
        return null;
      }
    },
    () => undefined,
  );
  return useMemo(() => {
    if (!raw) return raw === undefined ? undefined : null;
    try {
      return JSON.parse(raw) as Session;
    } catch {
      return null;
    }
  }, [raw]);
}
