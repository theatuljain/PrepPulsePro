"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { TestRef } from "@/types";
import { SAVED, type Session } from "./exam/session";

export type Running = { test: TestRef; title: string; subtitle: string; answered: number; total: number; paused: boolean };

/** Tests that were started in this browser and not submitted. */
export function readRunning(): Running[] {
  try {
    return Object.keys(localStorage).sort().flatMap((key) => {
      const [, kind, id] = /^ppp:(practice|live):(.+)$/.exec(key) ?? [];
      const session = id && (JSON.parse(localStorage.getItem(key) ?? "null") as Session | null);
      if (!session || session.result) return [];
      return [{
        test: { kind: kind as TestRef["kind"], id },
        title: session.paper.title,
        subtitle: session.paper.subtitle,
        answered: Object.keys(session.answers).length,
        total: session.paper.sections.reduce((t, s) => t + s.count, 0),
        paused: session.pausedLeft !== undefined,
      }];
    });
  } catch {
    return [];
  }
}

function subscribe(changed: () => void) {
  window.addEventListener(SAVED, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(SAVED, changed);
    window.removeEventListener("storage", changed);
  };
}

export function useRunning() {
  const text = useSyncExternalStore(subscribe, () => JSON.stringify(readRunning()), () => "[]");
  return useMemo(() => JSON.parse(text) as Running[], [text]);
}
