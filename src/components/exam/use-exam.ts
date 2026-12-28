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

  const [draft, setDraft] = useState<number | null>(session.answers[q.id] ?? null);
  const [left, setLeft] = useState(() => session.pausedLeft ?? session.deadline - Date.now());

  // In a sectional paper only one section is open, chosen by the time that has passed.
  const sectionMs = (paper.sectionMinutes ?? 0) * 60_000;
  const timed = sectionMs > 0;
  const lastSection = paper.paper.length - 1;
  const openSection = (remaining: number) =>
    Math.min(Math.max(Math.floor((sectionMs * paper.paper.length - remaining) / sectionMs), 0), lastSection);
  const firstOf = (i: number) => flat.findIndex((f) => f.section === i);
  const from = timed ? firstOf(section) : 0;
  const to = timed ? from + paper.paper[section].questions.length - 1 : flat.length - 1;
  const first = session.current === from;
  const last = session.current === to;
  const clock = timed ? Math.min(Math.max(left - (lastSection - section) * sectionMs, 0), sectionMs) : left;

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

  /** Opens a later section at its first question. */
  function openNext(index: number, patch: Partial<Session>) {
    const current = firstOf(index);
    const { id } = flat[current].q;
    onChange({ ...session, ...patch, current, visited: { ...session.visited, [id]: true } });
    setDraft(session.answers[id] ?? null);
    setPanel(false);
    top.current?.scrollTo(0, 0);
  }

  /** Gives up the time left in this section. */
  function endSection() {
    if (!timed || section === lastSection || left <= 0) return;
    const skipped = Math.max(session.deadline - Date.now() - (lastSection - section) * sectionMs, 0);
    setLeft(left - skipped);
    openNext(section + 1, {
      deadline: session.deadline - skipped,
      skippedMs: (session.skippedMs ?? 0) + skipped,
    });
  }

  const tick = useEffectEvent(() => {
    if (paused) return;
    const remaining = session.deadline - Date.now();
    setLeft(remaining);
    if (timed && remaining > 0 && openSection(remaining) > section) openNext(openSection(remaining), {});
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
  function move(target: number, patch: Partial<Session> = {}) {
    if (left <= 0) return;
    const index = Math.min(Math.max(target, from), to);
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
  const low = clock < (timed ? 2 : 5) * 60_000;
  const timeUp = left <= 0;

  return {
    paper, flat, q, section, first, last, timed, clock, left, low, timeUp, draft, setDraft, unsaved, counts,
    panel, setPanel, top, confirmBox, sending, error, submit, paused, resume,
    /** Everyone shares one clock in a live exam, so it cannot be paused. */
    pause: testRef.kind === "practice" ? pause : null,
    move, saveNext, markNext, clear, firstOf, endSection,
  };
}

export type Exam = ReturnType<typeof useExam>;
