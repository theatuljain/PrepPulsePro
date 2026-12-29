"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Change, SavedQuestion, SavedTest, StudentLists, TestRecord } from "@/types";
import { SAVED } from "./exam/session";

/** Lists kept in this browser. account.ts also keeps them in the account of a student who is logged in. */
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

/** Whose lists these are, and the changes that the account has not received yet. */
export const OWNER = "ppp:owner";
const PENDING = "ppp:pending";
/** Fired when a new change waits for the account. */
export const CHANGED = "ppp:changed";

export function pendingChanges(): Change[] {
  return parse(raw(PENDING as Key)) as unknown as Change[];
}

/** Removes the first changes, after the account has them. */
export const dropPending = (count: number) => localStorage.setItem(PENDING, JSON.stringify(pendingChanges().slice(count)));

const questionKey = (q: SavedQuestion) => `${q.exam}.${q.stage}.${q.id}`;
const questionChange = ({ id, exam, stage, test, source, lang, savedAt }: SavedQuestion): Change =>
  ({ list: "questions", id, exam, stage, test, source, lang, savedAt });
/** Tests from an older version of the site get an id from their time. */
const withId = (r: TestRecord): TestRecord => ({ ...r, id: r.id ?? `${r.at}-${r.test.id}` });

/** What changed between two versions of a list. */
function changesOf(key: Key, before: unknown[], after: unknown[]): Change[] {
  if (key === "ppp:saved-tests") {
    const [a, b] = [before, after] as SavedTest[][];
    return [
      ...a.filter((s) => !b.some((t) => t.id === s.id)).map((s): Change => ({ list: "tests", id: s.id })),
      ...b.filter((s) => !a.some((t) => t.id === s.id)).map((s): Change => ({ list: "tests", ...s })),
    ];
  }
  if (key === "ppp:saved-questions") {
    const [a, b] = [before, after] as SavedQuestion[][];
    const [old, now] = [new Set(a.map(questionKey)), new Set(b.map(questionKey))];
    return [
      ...a.filter((q) => !now.has(questionKey(q))).map((q) => ({ ...questionChange(q), savedAt: undefined }) as Change),
      ...b.filter((q) => !old.has(questionKey(q))).map(questionChange),
    ];
  }
  if (key === "ppp:history") {
    const old = new Set((before as TestRecord[]).map((r) => withId(r).id));
    return (after as TestRecord[]).map(withId).filter((r) => !old.has(r.id)).map((record) => ({ list: "history", record }));
  }
  return [];
}

function queue(changes: Change[]) {
  if (changes.length) localStorage.setItem(PENDING, JSON.stringify([...pendingChanges(), ...changes]));
}

/** Everything in this browser goes to the account of the student who logs in here first. */
export const queueEverything = () =>
  (["ppp:saved-tests", "ppp:saved-questions", "ppp:history"] as const).forEach((key) => queue(changesOf(key, [], parse(raw(key)))));

/** Shows the lists of the account in this browser. */
export function showLists({ history, tests, questions }: StudentLists) {
  localStorage.setItem("ppp:history", JSON.stringify(history));
  localStorage.setItem("ppp:saved-tests", JSON.stringify(tests));
  localStorage.setItem("ppp:saved-questions", JSON.stringify(questions));
  window.dispatchEvent(new Event(SAVED));
}

/** Removes everything of one student, so the next person at this computer does not see it. */
export function clearBrowser() {
  Object.keys(localStorage).filter((key) => key.startsWith("ppp:")).forEach((key) => localStorage.removeItem(key));
  window.dispatchEvent(new Event(SAVED));
}

/** Returns false when the browser blocks or runs out of storage. */
export function changeStored<K extends Key>(key: K, change: (list: Lists[K]) => Lists[K]) {
  try {
    const before = parse<K>(raw(key));
    const after = change(before);
    localStorage.setItem(key, JSON.stringify(after));
    if (localStorage.getItem(OWNER)) {
      queue(changesOf(key, before, after));
      window.dispatchEvent(new Event(CHANGED));
    }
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

/** Long lists of tests read the same text many times, so the last one of each key is kept. */
const last = new Map<Key, { text: string; list: unknown }>();
function parsed<K extends Key>(key: K, text: string) {
  if (last.get(key)?.text !== text) last.set(key, { text, list: parse<K>(text) });
  return last.get(key)!.list as Lists[K];
}

/** undefined while the page is loading. */
export function useStored<K extends Key>(key: K): Lists[K] | undefined {
  const text = useSyncExternalStore(subscribe, () => raw(key), () => undefined);
  return useMemo(() => (text === undefined ? undefined : parsed(key, text)), [key, text]);
}
