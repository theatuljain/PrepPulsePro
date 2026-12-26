"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getSolution } from "@/app/actions";
import { exams, subjects } from "@/lib/exams";
import type { SavedQuestion, SubjectKey } from "@/types";
import { useSession } from "./exam/use-session";
import { countBy, ExamPills } from "./exam-pills";
import { changeStored, useStored } from "./stored";

const same = (a: SavedQuestion, b: SavedQuestion) => a.id === b.id && a.exam === b.exam && a.stage === b.stage;
/** Question ids look like maths-12. */
const subjectOf = (q: SavedQuestion) => q.id.split("-")[0] as SubjectKey;

export function SavedView() {
  const saved = useStored("ppp:saved-questions");
  const [exam, setExam] = useState("");
  const [removed, setRemoved] = useState<SavedQuestion | null>(null);

  if (!saved) return <p className="mt-6">Opening your saved questions…</p>;

  const remove = (q: SavedQuestion) => {
    changeStored("ppp:saved-questions", (list) => list.filter((s) => !same(s, q)));
    setRemoved(q);
  };
  const undo = () => {
    if (!removed) return;
    changeStored("ppp:saved-questions", (list) =>
      [removed, ...list.filter((s) => !same(s, removed))].toSorted((a, b) => b.savedAt - a.savedAt),
    );
    setRemoved(null);
  };

  const counts = countBy(saved.map((s) => s.exam));
  // Removing the last question of an exam also removes its filter.
  const active = counts[exam] ? exam : "";
  const groups = exams
    .filter((e) => !active || e.slug === active)
    .flatMap((e) => e.stages.map((stage) => ({ exam: e, stage })))
    .map((g) => ({ ...g, list: saved.filter((s) => s.exam === g.exam.slug && s.stage === g.stage.slug) }))
    .filter((g) => g.list.length > 0);

  return (
    <div className="mt-6">
      <p role="status" className={removed ? "mb-4 flex items-center gap-4 rounded-xl bg-mist px-4 py-2" : ""}>
        {removed && (
          <>
            Question removed.
            <button onClick={undo} className="min-h-11 font-semibold underline underline-offset-4">Undo</button>
          </>
        )}
      </p>
      {saved.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold">No saved questions</h2>
          <p className="mt-1 text-muted">Press Save question in a test or on its Solutions page. The question then appears here.</p>
          <Link href="/exams/ssc" className="btn btn-primary mt-5">Choose a test</Link>
        </div>
      ) : (
        <>
          <ExamPills counts={counts} active={active} onPick={setExam} />
          {groups.map(({ exam: e, stage, list }) => (
            <section key={`${e.slug}.${stage.slug}`} className="mt-8">
              <h2 className="text-2xl font-bold">{e.name} {stage.name}</h2>
              {(Object.keys(subjects) as SubjectKey[]).map((key) => {
                const items = list.filter((s) => subjectOf(s) === key);
                return items.length === 0 ? null : (
                  <details key={key} open className="mt-3">
                    <summary className="cursor-pointer py-2 text-lg font-semibold">
                      {subjects[key]} ({items.length})
                    </summary>
                    <ul className="mt-1 grid items-start gap-4 xl:grid-cols-2">
                      {items.map((q) => <Card key={q.id} q={q} onRemove={() => remove(q)} />)}
                    </ul>
                  </details>
                );
              })}
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function Card({ q, onRemove }: { q: SavedQuestion; onRemove: () => void }) {
  const session = useSession(q.test);
  const [solution, setSolution] = useState<{ answer: number; explanation: string } | null>(null);
  const [message, setMessage] = useState("");
  const running = !!session && !session.result;

  async function show() {
    setMessage("Loading the answer…");
    try {
      const res = await getSolution(q.test, q.id);
      if (res.ok) setSolution(res);
      setMessage(res.ok ? "" : res.error);
    } catch {
      setMessage("The answer could not be loaded. Check your internet connection and try again.");
    }
  }

  return (
    <li className="rounded-2xl border border-line bg-white p-5">
      <p className="text-lg leading-relaxed whitespace-pre-line">{q.text}</p>
      <ol className="mt-3 space-y-1">
        {q.options.map((option, i) => (
          <li
            key={option}
            className={`flex justify-between gap-4 rounded-md px-3 py-2 ${
              solution?.answer === i ? "bg-[#e6f5ea] font-semibold" : "bg-ivory"
            }`}
          >
            {option}
            {solution?.answer === i && <strong className="shrink-0 text-[#176b2d]">Correct answer</strong>}
          </li>
        ))}
      </ol>
      {solution && <p className="mt-3 text-muted">{solution.explanation}</p>}
      <p role="status" className={message ? "mt-3" : ""}>{message}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">From {q.source}</p>
        <div className="flex gap-2">
          <button className="btn btn-plain gap-2 px-4" onClick={onRemove}>
            <Trash2 aria-hidden className="size-4" /> Remove
          </button>
          {running ? (
            <Link href={q.test.kind === "live" ? `/live/${q.test.id}` : `/test/${q.test.id}`} className="btn btn-primary px-4">
              Finish the test first
            </Link>
          ) : (
            <button className="btn btn-primary px-4" onClick={() => (solution ? setSolution(null) : void show())}>
              {solution ? "Hide answer" : "Show answer"}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
