"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { submitTest } from "@/app/actions";
import { formatClock } from "@/lib/time";
import type { TestRef } from "@/types";
import { Marker, statusLabel, type Status } from "./marker";
import { statusOf, type Session } from "./session";

const legend: Status[] = ["answered", "skipped", "marked", "answered-marked", "unseen"];

function tally(session: Session, ids: string[]) {
  const counts: Record<Status, number> = {
    answered: 0, skipped: 0, marked: 0, "answered-marked": 0, unseen: 0,
  };
  for (const id of ids) counts[statusOf(session, id)]++;
  return counts;
}

export function Runner({
  testRef,
  session,
  onChange,
}: {
  testRef: TestRef;
  session: Session;
  onChange: (next: Session | null) => void;
}) {
  const { paper } = session;
  const flat = paper.paper.flatMap((s, section) => s.questions.map((q) => ({ q, section })));
  const { q, section } = flat[session.current];
  const last = session.current === flat.length - 1;

  const [draft, setDraft] = useState<number | null>(session.answers[q.id] ?? null);
  const [left, setLeft] = useState(() => session.deadline - Date.now());
  const [large, setLarge] = useState(false);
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
      const res = await submitTest(testRef, session.answers, session.attemptId);
      if (res.ok) {
        window.scrollTo(0, 0);
        onChange({ ...session, result: res.result });
        return;
      }
      setError(res.error);
    } catch {
      setError("Your test was not submitted. Your answers are safe. Check your internet connection and try again.");
    }
    setSending(false);
  }

  const tick = useEffectEvent(() => {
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
    window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, []);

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

  return (
    <div className="flex h-dvh flex-col bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-2">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">{paper.title}</h1>
          <p className="truncate text-sm text-muted">{paper.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <button
            className="btn btn-plain hidden px-3 lg:inline-flex"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.();
            }}
          >
            Full screen
          </button>
          <p
            role="timer"
            className={`rounded-md px-3 py-1 text-center ${low ? "bg-skip text-white" : "bg-ink text-white"}`}
          >
            <span className="block text-xs">Time left</span>
            <span className="text-xl leading-tight font-bold tabular-nums">{formatClock(left)}</span>
          </p>
        </div>
      </header>

      <nav aria-label="Subjects" className="flex shrink-0 overflow-x-auto border-b border-line bg-mist">
        {paper.paper.map((s, i) => {
          const c = tally(session, s.questions.map((x) => x.id));
          return (
            <button
              key={s.key}
              aria-current={i === section ? "true" : undefined}
              onClick={() => move(firstOf(i))}
              className={`min-h-11 shrink-0 border-r border-line px-4 font-medium ${
                i === section ? "bg-brand text-white" : "hover:bg-white"
              }`}
            >
              {s.name}{" "}
              <span className="tabular-nums">
                ({c.answered + c["answered-marked"]}/{s.questions.length})
              </span>
            </button>
          );
        })}
      </nav>

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line px-4 py-1.5 sm:px-6">
            <h2 className="text-lg font-bold">Question {session.current + 1}</h2>
            <div className="flex items-center gap-4 text-sm">
              <span>
                Marks <strong className="text-done">+{paper.marks}</strong>
                {paper.negative > 0 && <strong className="ml-2 text-skip">−{paper.negative}</strong>}
              </span>
              <button
                aria-pressed={large}
                onClick={() => setLarge(!large)}
                className="min-h-11 underline underline-offset-4"
              >
                {large ? "Normal text" : "Larger text"}
              </button>
              <button
                onClick={() => setPanel(true)}
                className="min-h-11 font-semibold text-brand underline underline-offset-4 lg:hidden"
              >
                All questions
              </button>
            </div>
          </div>

          <div ref={top} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            <fieldset key={q.id} disabled={timeUp} className={`max-w-3xl ${large ? "text-2xl" : "text-lg"}`}>
              <legend className="leading-relaxed whitespace-pre-line">{q.text}</legend>
              <div className="mt-5 space-y-2.5">
                {q.options.map((option, i) => (
                  <label
                    key={option}
                    className="flex items-center gap-4 rounded-md border border-line px-4 py-3 hover:border-ink has-checked:border-brand has-checked:bg-[#eef3ff]"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={draft === i}
                      onChange={() => setDraft(i)}
                      className="size-5 shrink-0 accent-brand"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-4 min-h-6 text-pulse-dark">
              {unsaved ? `Not saved yet. Press ${last ? "Save" : "Save and next"} to keep this answer.` : ""}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-line bg-mist p-3 sm:flex sm:flex-wrap sm:px-6">
            <button className="btn btn-plain px-3" disabled={session.current === 0} onClick={() => move(session.current - 1)}>
              Previous
            </button>
            <button className="btn btn-plain px-3" disabled={last} onClick={() => move(session.current + 1)}>
              Skip
            </button>
            <button className="btn btn-plain px-3" onClick={clear}>
              Clear
            </button>
            <button
              className="btn order-last col-span-3 border-2 border-mark bg-white px-4 text-mark hover:bg-mark hover:text-white sm:order-none sm:ml-auto"
              onClick={markNext}
            >
              {last ? "Mark for review" : "Mark for review and next"}
            </button>
            <button className="btn col-span-3 bg-done px-6 text-white hover:bg-ink" onClick={saveNext}>
              {last ? "Save" : "Save and next"}
            </button>
          </div>
        </main>

        {panel && (
          <button
            aria-label="Close question panel"
            className="fixed inset-0 z-10 bg-ink/50 lg:hidden"
            onClick={() => setPanel(false)}
          />
        )}
        <aside
          aria-label="Question panel"
          className={`${panel ? "flex" : "hidden"} fixed inset-y-0 right-0 z-20 w-80 max-w-[88vw] flex-col border-l border-line bg-white lg:static lg:flex`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
            <p className="min-w-0 truncate">
              <span className="block text-sm text-muted">Candidate</span>
              <strong>{session.name}</strong>
            </p>
            <button className="min-h-11 underline lg:hidden" onClick={() => setPanel(false)}>
              Close
            </button>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line p-4 text-sm">
            {legend.map((status) => (
              <li key={status} className="flex items-center gap-2">
                <Marker status={status} className="size-7 text-sm">{counts[status]}</Marker>
                {statusLabel[status]}
              </li>
            ))}
          </ul>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <h2 className="font-bold">{paper.paper[section].name}</h2>
            <ol className="mt-3 grid grid-cols-5 gap-2.5">
              {flat.map((f, i) => {
                if (f.section !== section) return null;
                const status = statusOf(session, f.q.id);
                return (
                  <li key={f.q.id}>
                    <button
                      onClick={() => move(i)}
                      aria-label={`Question ${i + 1}, ${statusLabel[status]}`}
                      aria-current={i === session.current ? "true" : undefined}
                      className={`flex size-11 items-center justify-center rounded-md ${
                        i === session.current ? "ring-2 ring-ink" : ""
                      }`}
                    >
                      <Marker status={status} className="size-9">{i + 1}</Marker>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="border-t border-line p-4">
            <button
              className="btn btn-primary w-full"
              onClick={() => {
                setPanel(false);
                confirmBox.current?.showModal();
              }}
            >
              Submit test
            </button>
          </div>
        </aside>
      </div>

      <dialog
        ref={confirmBox}
        aria-labelledby="submit-title"
        onCancel={(e) => (sending || timeUp) && e.preventDefault()}
        className="m-auto w-[min(42rem,94vw)] rounded-lg p-5 text-ink sm:p-7"
      >
        <h2 id="submit-title" className="text-2xl font-bold">
          {timeUp ? "Time is up" : "Submit your test?"}
        </h2>
        <p className="mt-1 text-muted">
          {timeUp
            ? "Your saved answers are being submitted."
            : `You have ${formatClock(left)} left. You cannot change answers after submitting.`}
        </p>
        {unsaved && !timeUp && (
          <p className="mt-3 rounded-md bg-[#fff3e6] px-4 py-3">
            Your choice on question {session.current + 1} is not saved, so it will not be marked.
          </p>
        )}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="py-2 pr-3">Subject</th>
                <th className="px-2 py-2">Answered</th>
                <th className="px-2 py-2">Skipped</th>
                <th className="px-2 py-2">Marked</th>
                <th className="py-2 pl-2">Not visited</th>
              </tr>
            </thead>
            <tbody>
              {paper.paper.map((s) => {
                const c = tally(session, s.questions.map((x) => x.id));
                return (
                  <tr key={s.key} className="border-b border-line tabular-nums">
                    <td className="py-2 pr-3">{s.name}</td>
                    <td className="px-2">{c.answered + c["answered-marked"]}</td>
                    <td className="px-2">{c.skipped}</td>
                    <td className="px-2">{c.marked + c["answered-marked"]}</td>
                    <td className="pl-2">{c.unseen}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {error && <p role="alert" className="mt-4 font-semibold text-skip">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {!timeUp && (
            <button className="btn btn-plain" disabled={sending} onClick={() => confirmBox.current?.close()}>
              Go back to the test
            </button>
          )}
          <button className="btn btn-primary" disabled={sending} onClick={() => void submit()}>
            {sending ? "Submitting…" : "Submit test"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
