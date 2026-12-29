"use client";

import Link from "next/link";
import { useState } from "react";
import { findStage } from "@/lib/exams";
import { percent } from "@/lib/progress";
import { formatIst } from "@/lib/time";
import type { TestRecord } from "@/types";
import { num, pathFor } from "./exam/session";
import { useAccount } from "./account";
import { useCatalog } from "./catalog-context";
import { useSession } from "./exam/use-session";
import { countBy, ExamPills } from "./exam-pills";
import { useStored } from "./stored";

function formatTime(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function ReportsView() {
  const history = useStored("ppp:history");
  const [exam, setExam] = useState("");

  if (!history) return <p className="mt-6">Opening your reports…</p>;
  if (history.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold">No reports yet</h2>
        <p className="mt-1 text-muted">Submit a test and its report appears here.</p>
        <Link href="/exams" className="btn btn-primary mt-5">Choose a test</Link>
      </div>
    );
  }

  const shown = history.filter((r) => !exam || r.exam === exam);
  const sum = (f: (r: TestRecord) => number) => shown.reduce((t, r) => t + f(r), 0);
  const correct = sum((r) => r.correct);
  const answered = correct + sum((r) => r.wrong);
  const best = shown.reduce((a, b) => (b.score / b.max > a.score / a.max ? b : a));

  const bySubject = new Map<string, { correct: number; wrong: number; total: number }>();
  for (const s of shown.flatMap((r) => r.sections)) {
    const row = bySubject.get(s.name) ?? { correct: 0, wrong: 0, total: 0 };
    bySubject.set(s.name, { correct: row.correct + s.correct, wrong: row.wrong + s.wrong, total: row.total + s.total });
  }

  return (
    <div className="mt-6">
      <ExamPills counts={countBy(history.map((r) => r.exam))} active={exam} onPick={setExam} />
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {[
          ["Tests taken", `${shown.length}`],
          ["Best score", `${num(best.score)} / ${num(best.max)}`],
          ["Accuracy", answered ? `${percent(correct, answered)}%` : "–"],
          ["Questions answered", `${answered}`],
          ["Time spent", formatTime(sum((r) => r.usedMs))],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-4 last:odd:col-span-2 sm:p-5 lg:last:odd:col-span-1">
            <dt className="text-muted">{label}</dt>
            <dd className="mt-1 font-heading text-2xl font-extrabold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid items-start gap-8 xl:grid-cols-[1.7fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">Test history</h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {shown.map((r) => (
              <Row
                key={r.id ?? r.at}
                record={r}
                latest={history.find((h) => h.test.kind === r.test.kind && h.test.id === r.test.id) === r}
              />
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-bold">Subjects</h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {[...bySubject].map(([name, s]) => (
              <li key={name} className="p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-bold">{name}</h3>
                  <p className="shrink-0 text-muted">
                    {s.correct + s.wrong ? `${percent(s.correct, s.correct + s.wrong)}% accuracy` : "Not attempted"}
                  </p>
                </div>
                <div aria-hidden className="mt-2.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-mist">
                  <span className="bg-done" style={{ width: `${percent(s.correct, s.total)}%` }} />
                  <span className="bg-skip" style={{ width: `${percent(s.wrong, s.total)}%` }} />
                </div>
                <p className="mt-2 flex flex-wrap gap-x-4 text-sm tabular-nums">
                  <span className="font-semibold text-[#176b2d]">{s.correct} correct</span>
                  <span className="font-semibold text-[#a92c19]">{s.wrong} wrong</span>
                  <span className="text-muted">{s.total - s.correct - s.wrong} not answered</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Row({ record: r, latest }: { record: TestRecord; latest: boolean }) {
  // Solutions are kept only for the newest attempt of each test.
  const session = useSession(r.test);
  const student = useAccount()?.student;
  const open = latest && (session ? session.result : r.review && student);
  const { exams } = useCatalog();
  const place = findStage(exams, r.exam, r.stage);
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-5">
      <div className="min-w-0 flex-1 basis-60">
        <h3 className="text-lg font-bold">{r.title}</h3>
        <p className="text-muted">
          {place && `${place.exam.name} ${place.stage.name}, `}{formatIst(r.at)}
        </p>
        <p className="mt-1 text-sm tabular-nums">
          {r.correct} correct, {r.wrong} wrong, {r.unattempted} not answered in {formatTime(r.usedMs)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="font-heading text-xl font-extrabold tabular-nums">
          {num(r.score)} <span className="text-base font-semibold text-muted">/ {num(r.max)}</span>
        </p>
        {open && (
          <div className="flex gap-2">
            <Link href={pathFor("analysis", r.test)} aria-label={`Analysis of ${r.title}`} className="btn btn-plain px-4">Analysis</Link>
            <Link href={pathFor("solutions", r.test)} aria-label={`Solutions of ${r.title}`} className="btn btn-primary px-4">Solutions</Link>
          </div>
        )}
      </div>
    </li>
  );
}
