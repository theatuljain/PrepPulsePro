"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { refreshLiveResult } from "@/app/actions";
import type { TestRef } from "@/types";
import type { Session } from "./session";

type Filter = "all" | "correct" | "wrong" | "blank";
const filters: [Filter, string][] = [
  ["all", "All"],
  ["correct", "Correct"],
  ["wrong", "Wrong"],
  ["blank", "Not answered"],
];

const num = (n: number) => String(Math.round(n * 100) / 100).replace("-", "−");

export function ResultView({
  testRef,
  session,
  onChange,
}: {
  testRef: TestRef;
  session: Session;
  onChange: (next: Session | null) => void;
}) {
  const { paper, answers } = session;
  const result = session.result!;
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const attempted = result.correct + result.wrong;
  const solutions = result.solutions;

  const questions = paper.paper
    .flatMap((s) => s.questions)
    .map((q, i) => {
      const given = answers[q.id];
      const state: Filter =
        given === undefined ? "blank" : given === solutions?.[q.id].answer ? "correct" : "wrong";
      return { q, number: i + 1, given, state };
    });

  const refresh = () =>
    start(async () => {
      setError(null);
      try {
        const res = await refreshLiveResult(testRef.id, session.attemptId ?? "");
        if (res.ok) onChange({ ...session, result: res.result });
        else setError(res.error);
      } catch {
        setError("The result could not be updated. Check your internet connection and try again.");
      }
    });

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <p className="text-muted">
        {paper.title}, {paper.subtitle}
      </p>
      <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
        {session.name}, you scored {num(result.score)} out of {num(result.max)}
      </h1>
      {result.late && (
        <p className="mt-4 rounded-md bg-[#fff3e6] px-4 py-3">
          Your test reached us after the time ended, so it is not ranked.
        </p>
      )}

      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-5 sm:grid-cols-4">
        {[
          ["Correct", result.correct],
          ["Wrong", result.wrong],
          ["Not answered", result.unattempted],
          ["Accuracy", attempted ? `${Math.round((result.correct / attempted) * 100)}%` : "No answers"],
          ...(result.rank ? [["Rank so far", `${result.rank} of ${result.participants}`]] : []),
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        {testRef.kind === "practice" ? (
          <button className="btn btn-primary" onClick={() => onChange(null)}>
            Take this test again
          </button>
        ) : (
          <button className="btn btn-primary" disabled={pending} onClick={refresh}>
            {pending ? "Checking…" : "Check rank and solutions"}
          </button>
        )}
        <Link href={paper.backHref} className="btn btn-plain">
          {testRef.kind === "practice" ? "Choose another test" : "All live exams"}
        </Link>
      </div>
      {error && <p role="alert" className="mt-4 font-semibold text-skip">{error}</p>}

      <h2 className="mt-10 text-2xl font-bold">Score by subject</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="py-2 pr-4">Subject</th>
              <th className="py-2 pr-4">Questions</th>
              <th className="py-2 pr-4">Correct</th>
              <th className="py-2 pr-4">Wrong</th>
              <th className="py-2">Score</th>
            </tr>
          </thead>
          <tbody>
            {result.sections.map((s) => (
              <tr key={s.name} className="border-b border-line tabular-nums">
                <td className="py-2.5 pr-4">{s.name}</td>
                <td className="pr-4">{s.total}</td>
                <td className="pr-4">{s.correct}</td>
                <td className="pr-4">{s.wrong}</td>
                <td className="font-bold">{num(s.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-2xl font-bold">Solutions</h2>
      {!solutions ? (
        <p className="mt-3 text-lg">
          Solutions open after the live exam closes for everyone. Come back to this page then.
        </p>
      ) : (
        <>
          <div role="group" aria-label="Filter solutions" className="mt-3 flex flex-wrap gap-2">
            {filters.map(([value, label]) => (
              <button
                key={value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`btn px-4 ${filter === value ? "bg-ink text-white" : "btn-plain"}`}
              >
                {label} (
                {value === "all" ? questions.length : questions.filter((x) => x.state === value).length})
              </button>
            ))}
          </div>
          <ol className="mt-4 divide-y divide-line">
            {questions
              .filter((x) => filter === "all" || x.state === filter)
              .map(({ q, number, given }) => (
                <li key={q.id} className="py-6">
                  <p className="text-lg leading-relaxed whitespace-pre-line">
                    <strong>{number}.</strong> {q.text}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {q.options.map((option, i) => {
                      const right = i === solutions[q.id].answer;
                      const chosen = i === given;
                      return (
                        <li
                          key={option}
                          className={`flex flex-wrap justify-between gap-x-4 rounded-md px-3 py-2 ${
                            right ? "bg-[#e6f5ea]" : chosen ? "bg-[#fdebe8]" : ""
                          }`}
                        >
                          <span>{option}</span>
                          {(right || chosen) && (
                            <strong className={right ? "text-[#176b2d]" : "text-[#a92c19]"}>
                              {right ? (chosen ? "Your answer, correct" : "Correct answer") : "Your answer, wrong"}
                            </strong>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 text-muted">{solutions[q.id].explanation}</p>
                </li>
              ))}
          </ol>
          {filter !== "all" && !questions.some((x) => x.state === filter) && (
            <p className="mt-2">No questions here.</p>
          )}
        </>
      )}
    </main>
  );
}
