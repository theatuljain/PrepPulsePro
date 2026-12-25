"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { formatIst, formatWait } from "@/lib/time";
import type { PaperMeta } from "@/types";
import { useNow } from "../use-now";
import { Marker, type Status } from "./marker";

export type Schedule = { startAt: number; endAt: number; now: number };

const states: [Status, string][] = [
  ["unseen", "You have not opened this question yet."],
  ["skipped", "You opened it but did not save an answer."],
  ["answered", "Your answer is saved and will be marked."],
  ["marked", "You want to come back to it. No answer is saved."],
  ["answered-marked", "Your answer is saved and will be marked, and you want to check it again."],
];

export function Instructions({
  meta,
  schedule,
  onBegin,
}: {
  meta: PaperMeta;
  schedule?: Schedule;
  onBegin: (name: string) => Promise<string | null>;
}) {
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const now = useNow(schedule?.now ?? 0);
  const waiting = schedule ? now < schedule.startAt : false;
  const closed = schedule ? now >= schedule.endAt : false;
  const total = meta.sections.reduce((t, s) => t + s.count, 0);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    start(async () => {
      try {
        const problem = await onBegin(name.trim());
        if (problem) setError(problem);
      } catch {
        setError("The test could not be opened. Check your internet connection and try again.");
      }
    });
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link href={meta.backHref} className="text-muted underline underline-offset-4 hover:text-brand">
        Leave this page
      </Link>
      <h1 className="mt-5 text-3xl font-bold sm:text-4xl">{meta.title}</h1>
      <p className="mt-1 text-lg text-muted">{meta.subtitle}</p>
      {meta.note && <p className="mt-4 rounded-md bg-[#fff3e6] px-4 py-3">{meta.note}</p>}

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-4">
        {[
          ["Questions", total],
          ["Time", `${meta.minutes} minutes`],
          ["Correct answer", `+${meta.marks}`],
          ["Wrong answer", meta.negative ? `−${meta.negative}` : "No deduction"],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-8 text-2xl font-bold">Read before you start</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6 text-lg leading-relaxed">
        <li>The clock starts when you press the start button. It does not stop if you close the page.</li>
        <li>The test is submitted by itself when the time ends.</li>
        <li>
          Choose an option, then press <strong>Save and next</strong>. An option you choose but do
          not save is not marked.
        </li>
        <li>
          Press <strong>Skip</strong> to move on without answering, or{" "}
          <strong>Mark for review and next</strong> to return to a question later.
        </li>
        <li>Use the question panel to open any question. You can change a saved answer until you submit.</li>
        {schedule && (
          <li>
            This exam is open from {formatIst(schedule.startAt)} to {formatIst(schedule.endAt)}. If
            you join late, you may get less time. Solutions open after the exam closes.
          </li>
        )}
      </ol>

      <h2 className="mt-8 text-2xl font-bold">Question panel</h2>
      <ul className="mt-3 space-y-3">
        {states.map(([status, text]) => (
          <li key={status} className="flex items-center gap-4">
            <Marker status={status} className="size-9">1</Marker>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-2xl font-bold">Subjects</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {meta.sections.map((s) => (
          <li key={s.name} className="flex justify-between gap-4 py-2.5">
            <span>{s.name}</span>
            <span className="tabular-nums">{s.count} questions</span>
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="mt-8 rounded-md bg-mist p-5 text-lg font-semibold">This live exam has ended.</p>
      ) : (
        <form onSubmit={submit} className="mt-8 rounded-lg bg-mist p-5 sm:p-6">
          <label className="block max-w-sm font-semibold">
            Your name
            <input
              required
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field font-normal"
            />
          </label>
          <label className="mt-5 flex items-start gap-3">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-brand"
            />
            I have read the instructions and I am ready to begin.
          </label>
          {error && <p role="alert" className="mt-4 font-semibold text-skip">{error}</p>}
          <button className="btn btn-primary mt-5" disabled={pending || waiting || !agreed || !name.trim()}>
            {waiting && schedule
              ? `Starts in ${formatWait(schedule.startAt - now)}`
              : pending
                ? "Starting…"
                : "Start test"}
          </button>
        </form>
      )}
    </main>
  );
}
