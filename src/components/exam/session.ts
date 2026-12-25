import type { Paper, Result, TestRef } from "@/types";
import type { Status } from "./marker";

export type Session = {
  name: string;
  attemptId?: string;
  paper: Paper;
  deadline: number;
  current: number;
  answers: Record<string, number>;
  marked: Record<string, boolean>;
  visited: Record<string, boolean>;
  result?: Result;
};

const key = (ref: TestRef) => `ppp:${ref.kind}:${ref.id}`;

export function loadSession(ref: TestRef): Session | null {
  try {
    return JSON.parse(localStorage.getItem(key(ref)) ?? "null");
  } catch {
    return null;
  }
}

export function saveSession(ref: TestRef, session: Session | null) {
  try {
    if (session) localStorage.setItem(key(ref), JSON.stringify(session));
    else localStorage.removeItem(key(ref));
  } catch {
    // Private browsing can block storage. The test still works without resume.
  }
}

export function statusOf(s: Session, id: string): Status {
  const answered = s.answers[id] !== undefined;
  if (s.marked[id]) return answered ? "answered-marked" : "marked";
  if (answered) return "answered";
  return s.visited[id] ? "skipped" : "unseen";
}
