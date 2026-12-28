"use client";

import Link from "next/link";
import { useEffect } from "react";
import { refreshLiveResult } from "@/app/actions";
import { categoryHref } from "@/lib/catalog";
import { findExam } from "@/lib/exams";
import type { Result, TestRef } from "@/types";
import { loadSession, pathFor, saveSession, type Session } from "./session";
import { useSession } from "./use-session";

export type Finished = Session & { result: Result };

const testPath = ({ kind, id }: TestRef) => (kind === "live" ? `/live/${id}` : `/test/${id}`);
export const allTests = ({ kind, id }: TestRef) => {
  if (kind === "live") return { href: "/live", label: "All live exams" };
  const category = findExam(id.split(".")[0])?.category;
  return { href: category ? categoryHref(category) : "/exams", label: "All tests" };
};

/** Opens the saved result of a test, or explains that there is none in this browser. */
export function ResultGate({
  testRef,
  page,
  children,
}: {
  testRef: TestRef;
  page: "solutions" | "analysis";
  children: (session: Finished) => React.ReactNode;
}) {
  const session = useSession(testRef);
  const { kind, id } = testRef;

  // Solutions of a live exam open later, so ask the server each time the page opens.
  useEffect(() => {
    const saved = loadSession({ kind, id });
    if (kind !== "live" || !saved?.result || saved.result.solutions) return;
    refreshLiveResult(id, saved.attemptId ?? "")
      .then((res) => {
        if (res.ok) saveSession({ kind, id }, { ...saved, result: res.result });
      })
      .catch(() => {
        // The saved result stays on the page when the internet is off.
      });
  }, [kind, id]);

  if (session === undefined) return <p className="p-8 text-lg">Opening your result…</p>;
  if (!session?.result) {
    return (
      <div className="max-w-[104rem] px-4 py-12 sm:px-8">
        <h1 className="text-3xl font-bold">No result here yet</h1>
        <p className="mt-2 max-w-xl text-lg text-muted">
          Results are kept in the browser where you took the test. Take the test to see your{" "}
          {page === "solutions" ? "solutions" : "analysis"}.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href={testPath(testRef)} className="btn btn-pulse">Open the test</Link>
          <Link href={allTests(testRef).href} className="btn btn-plain">{allTests(testRef).label}</Link>
        </div>
      </div>
    );
  }

  return children(session as Finished);
}

/** Heading and links of the Analysis page. */
export function ResultFrame({
  testRef,
  children,
}: {
  testRef: TestRef;
  children: (session: Finished) => React.ReactNode;
}) {
  const all = allTests(testRef);
  return (
    <ResultGate testRef={testRef} page="analysis">
      {(session) => (
        <div className="max-w-[104rem] px-4 py-6 sm:px-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">Analysis</h1>
              <p className="mt-1 text-lg text-muted">{session.paper.title}, {session.paper.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href={pathFor("solutions", testRef)} className="btn btn-primary">See solutions</Link>
              {testRef.kind === "practice" && <Link href={testPath(testRef)} className="btn btn-plain">Reattempt</Link>}
              <Link href={all.href} className="btn btn-plain">{all.label}</Link>
            </div>
          </div>
          {children(session)}
        </div>
      )}
    </ResultGate>
  );
}
