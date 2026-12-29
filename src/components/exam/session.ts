import type { Lang, Paper, Result, TestRef } from "@/types";
import type { Status } from "./marker";

/** Fired in this tab after a session is written. */
export const SAVED = "ppp:saved";

export type Session = {
  name: string;
  /** A new id for each attempt. Missing in tests saved by an older version of the site. */
  run?: string;
  attemptId?: string;
  paper: Paper;
  deadline: number;
  /** Time given at the start. Missing in tests saved by an older version of the site. */
  totalMs?: number;
  /** Time that was left when the student paused. Set only while the test is paused. */
  pausedLeft?: number;
  /** Time given up by submitting sections early. */
  skippedMs?: number;
  current: number;
  answers: Record<string, number>;
  marked: Record<string, boolean>;
  visited: Record<string, boolean>;
  result?: Result;
  /** The language of the questions. Missing means English. */
  lang?: Lang;
};

export const sessionKey = (ref: TestRef) => `ppp:${ref.kind}:${ref.id}`;

export function loadSession(ref: TestRef): Session | null {
  try {
    return JSON.parse(localStorage.getItem(sessionKey(ref)) ?? "null");
  } catch {
    return null;
  }
}

export function saveSession(ref: TestRef, session: Session | null) {
  try {
    if (session) localStorage.setItem(sessionKey(ref), JSON.stringify(session));
    else localStorage.removeItem(sessionKey(ref));
    window.dispatchEvent(new Event(SAVED));
  } catch {
    // Private browsing can block storage. The test still works without resume.
  }
}

export const pathFor = (page: "solutions" | "analysis", ref: TestRef) => `/${page}/${ref.kind}/${ref.id}`;

/** The exam and stage a test belongs to. */
export function placeOf(ref: TestRef, paper: Paper) {
  const [exam, stage = ""] = ref.id.split(".");
  return { exam: paper.exam ?? exam, stage: paper.stage ?? stage };
}

export const num = (n: number) => String(Math.round(n * 100) / 100).replace("-", "−");

export function statusOf(s: Session, id: string): Status {
  const answered = s.answers[id] !== undefined;
  if (s.marked[id]) return answered ? "answered-marked" : "marked";
  if (answered) return "answered";
  return s.visited[id] ? "skipped" : "unseen";
}
