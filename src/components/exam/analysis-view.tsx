"use client";

import { useCallback, useEffect, useState } from "react";
import { getRanking } from "@/app/actions";
import type { Ranking, TestRef } from "@/types";
import { ResultFrame, type Finished } from "./result-frame";
import { num } from "./session";

export function AnalysisView({ testRef }: { testRef: TestRef }) {
  return (
    <ResultFrame testRef={testRef} page="analysis">
      {(session) => <Analysis testRef={testRef} session={session} />}
    </ResultFrame>
  );
}

function Analysis({ testRef: { kind, id }, session }: { testRef: TestRef; session: Finished }) {
  const { result, attemptId } = session;
  const [ranking, setRanking] = useState<Ranking | "loading" | "failed">("loading");
  const attempted = result.correct + result.wrong;
  const total = attempted + result.unattempted;
  const ready = typeof ranking === "object" ? ranking : null;

  const load = useCallback(
    () => getRanking({ kind, id }, attemptId).then(setRanking, () => setRanking("failed")),
    [kind, id, attemptId],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const facts: [string, string][] = [
    ["Rank", ready?.rank ? `${ready.rank} of ${ready.participants}` : ranking === "loading" ? "…" : "–"],
    ["Accuracy", attempted ? `${Math.round((result.correct / attempted) * 100)}%` : "–"],
    ["Attempted", `${attempted} of ${total}`],
  ];

  return (
    <>
      {result.late && (
        <p className="mt-6 rounded-xl bg-[#fff3e6] px-4 py-3">
          Your test reached us after the time ended, so it is not ranked.
        </p>
      )}
      <section className="dots mt-6 flex flex-wrap items-center gap-x-12 gap-y-6 rounded-3xl p-6 text-white sm:p-8">
        <div>
          <h2 className="font-sans text-[#d3e3df]">{session.name}, your score</h2>
          <p className="font-heading text-5xl font-extrabold text-gold tabular-nums">
            {num(result.score)}
            <span className="text-2xl text-white"> / {num(result.max)}</span>
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[#d3e3df]">{label}</dt>
              <dd className="font-heading text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">Score by subject</h2>
          <ul className="mt-4 space-y-4">
            {result.sections.map((s) => {
              const blank = s.total - s.correct - s.wrong;
              return (
                <li key={s.name} className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-lg font-bold">{s.name}</h3>
                    <p className="shrink-0 font-bold tabular-nums">{num(s.score)} marks</p>
                  </div>
                  <div aria-hidden className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full bg-mist">
                    <span className="bg-done" style={{ width: `${(s.correct / s.total) * 100}%` }} />
                    <span className="bg-skip" style={{ width: `${(s.wrong / s.total) * 100}%` }} />
                  </div>
                  <p className="mt-2.5 flex flex-wrap gap-x-5 tabular-nums">
                    <span className="font-semibold text-[#176b2d]">{s.correct} correct</span>
                    <span className="font-semibold text-[#a92c19]">{s.wrong} wrong</span>
                    <span className="text-muted">{blank} not answered</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold">Ranking</h2>
            <button className="min-h-11 font-semibold underline underline-offset-4" onClick={() => void load()}>
              Refresh
            </button>
          </div>
          <div aria-live="polite" className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
            {!ready ? (
              <p className="p-5">{ranking === "loading" ? "Loading the ranking…" : "The ranking could not be loaded. Press Refresh to try again."}</p>
            ) : ready.top.length === 0 ? (
              <p className="p-5">No ranking is available for this test yet.</p>
            ) : (
              <>
                <ol className="divide-y divide-line">
                  {ready.top.map((row, i) => (
                    <li
                      key={i}
                      className={`flex items-center gap-4 px-5 py-3 ${row.you ? "bg-[#fdf1d8] font-bold" : ""}`}
                    >
                      <span className="w-7 text-right font-heading font-bold tabular-nums">{row.rank}</span>
                      <span className="min-w-0 flex-1 truncate">{row.name}{row.you && " (you)"}</span>
                      <span className="tabular-nums">{num(row.score)}</span>
                    </li>
                  ))}
                </ol>
                <p className="border-t border-line bg-ivory px-5 py-3 text-sm text-muted">
                  {ready.participants} {ready.participants === 1 ? "student has" : "students have"} taken this test.
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
