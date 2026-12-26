"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { submitTest } from "@/app/actions";
import type { TestRef } from "@/types";
import type { Status } from "./marker";
import { statusOf, type Session } from "./session";

export type ExamProps = {
  testRef: TestRef;
  session: Session;
  onChange: (next: Session | null) => void;
};

export function tally(session: Session, ids: string[]) {
  const counts: Record<Status, number> = {
    answered: 0, skipped: 0, marked: 0, "answered-marked": 0, unseen: 0,
  };
  for (const id of ids) counts[statusOf(session, id)]++;
  return counts;
}

/** Timer, answers and submission, shared by every test screen. */
export function useExam({ testRef, session, onChange }: ExamProps) {
  const { paper } = session;
  const flat = paper.paper.flatMap((s, section) => s.questions.map((q) => ({ q, section })));
  const { q, section } = flat[session.current];
  const last = session.current === flat.length - 1;

  const [draft, setDraft] = useState<number | null>(session.answers[q.id] ?? null);
  const [left, setLeft] = useState(() => session.pausedLeft ?? session.deadline - Date.now());
  const paused = session.pausedLeft !== undefined;
  const [panel, setPanel] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirmBox = useRef<HTMLDialogElement>(null);
  const autoSent = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  async function submit() {
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await submitTest(testRef, session.answers, session.attemptId, session.name);
      if (res.ok) {
        window.scrollTo(0, 0);
        onChange({ ...session, attemptId: res.attemptId ?? session.attemptId, result: res.result });
        return;
      }
      setError(res.error);
    } catch {
      setError("Your test was not submitted. Your answers are safe. Check your internet connection and try again.");
    }
    setSending(false);
  }

  const tick = useEffectEvent(() => {
    if (paused) return;
    const remaining = session.deadline - Date.now();
    setLeft(remaining);
    if (remaining <= 0 && !autoSent.current) {
      autoSent.current = true;
      if (!confirmBox.current?.open) confirmBox.current?.showModal();
      void submit();
    }
  });

  useEffect(() => {
    const timer = setInterval(() => tick(), 500);
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    if (!paused) window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [paused]);

  function pause() {
    const remaining = session.deadline - Date.now();
    if (remaining <= 0 || sending) return;
    setLeft(remaining);
    onChange({ ...session, pausedLeft: remaining });
  }

  function resume() {
    const { pausedLeft = 0, ...rest } = session;
    onChange({ ...rest, deadline: Date.now() + pausedLeft });
  }

  /** Applies a change to the current question and opens another one. */
  function move(to: number, patch: Partial<Session> = {}) {
    if (left <= 0) return;
    const index = Math.min(Math.max(to, 0), flat.length - 1);
    const nextId = flat[index].q.id;
    const next = {
      ...session,
      ...patch,
      current: index,
      visited: { ...session.visited, [nextId]: true },
    };
    onChange(next);
    setDraft(next.answers[nextId] ?? null);
    setPanel(false);
    top.current?.scrollTo(0, 0);
  }

  const withDraft = () =>
    draft === null ? session.answers : { ...session.answers, [q.id]: draft };
  const without = <T,>(record: Record<string, T>) =>
    Object.fromEntries(Object.entries(record).filter(([id]) => id !== q.id)) as Record<string, T>;

  const saveNext = () =>
    move(session.current + 1, { answers: withDraft(), marked: without(session.marked) });
  const markNext = () =>
    move(session.current + 1, {
      answers: withDraft(),
      marked: { ...session.marked, [q.id]: true },
    });
  const clear = () =>
    move(session.current, { answers: without(session.answers), marked: without(session.marked) });

  const unsaved = draft !== null && draft !== session.answers[q.id];
  const counts = tally(session, flat.map((f) => f.q.id));
  const low = left < 5 * 60_000;
  const firstOf = (i: number) => flat.findIndex((f) => f.section === i);
  const timeUp = left <= 0;

  return {
    paper, flat, q, section, last, left, low, timeUp, draft, setDraft, unsaved, counts,
    panel, setPanel, top, confirmBox, sending, error, submit, paused, resume,
    /** Everyone shares one clock in a live exam, so it cannot be paused. */
    pause: testRef.kind === "practice" ? pause : null,
    move, saveNext, markNext, clear, firstOf,
  };
}

export type Exam = ReturnType<typeof useExam>;
