"use client";

import Link from "next/link";
import { useState } from "react";
import { findTest } from "@/lib/tests";
import { useCatalog } from "./catalog-context";
import { countBy, ExamPills } from "./exam-pills";
import { useStored } from "./stored";
import { TestRow } from "./test-row";

export function SavedTestsView() {
  const { exams } = useCatalog();
  const saved = useStored("ppp:saved-tests");
  const [exam, setExam] = useState("");

  if (!saved) return <p className="mt-6">Opening your saved tests…</p>;

  const tests = saved.flatMap((s) => findTest(exams, s.id) ?? []);
  if (tests.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold">No saved tests</h2>
        <p className="mt-1 text-muted">Press Save beside any test. The test then appears here, ready to open.</p>
        <Link href="/exams" className="btn btn-primary mt-5">Choose a test</Link>
      </div>
    );
  }

  const counts = countBy(tests.map((t) => t.exam.slug));
  // Removing the last test of an exam also removes its filter.
  const active = counts[exam] ? exam : "";
  return (
    <div className="mt-6">
      <ExamPills counts={counts} active={active} onPick={setExam} />
      {exams
        .filter((e) => !active || e.slug === active)
        .flatMap((e) => e.stages.map((stage) => ({ e, stage, list: tests.filter((t) => t.stage === stage) })))
        .filter((g) => g.list.length > 0)
        .map(({ e, stage, list }) => (
          <section key={`${e.slug}.${stage.slug}`} className="mt-8">
            <h2 className="text-2xl font-bold">{e.name} {stage.name}</h2>
            <ul className="mt-3 grid items-start gap-3.5 2xl:grid-cols-2">
              {list.map(({ test }) => <TestRow key={test.id} test={test} />)}
            </ul>
          </section>
        ))}
    </div>
  );
}
