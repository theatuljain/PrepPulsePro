"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { SavedQuestion, SavedTest, TestRecord } from "@/types";
import { SAVED } from "./exam/session";

/** Lists kept in this browser, because students do not have an account yet. */
type Lists = {
  "ppp:saved-questions": SavedQuestion[];
  "ppp:saved-tests": SavedTest[];
  "ppp:history": TestRecord[];
  "ppp:reported": string[];
};
type Key = keyof Lists;

function raw(key: Key) {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse<K extends Key>(text: string): Lists[K] {
  try {
    const list: unknown = JSON.parse(text);
    return (Array.isArray(list) ? list : []) as Lists[K];
  } catch {
    return [] as unknown as Lists[K];
  }
}

/** Returns false when the browser blocks or runs out of storage. */
export function changeStored<K extends Key>(key: K, change: (list: Lists[K]) => Lists[K]) {
  try {
    localStorage.setItem(key, JSON.stringify(change(parse<K>(raw(key)))));
    window.dispatchEvent(new Event(SAVED));
    return true;
  } catch {
    return false;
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

/** undefined while the page is loading. */
export function useStored<K extends Key>(key: K): Lists[K] | undefined {
  const text = useSyncExternalStore(subscribe, () => raw(key), () => undefined);
  return useMemo(() => (text === undefined ? undefined : parse<K>(text)), [text]);
}
