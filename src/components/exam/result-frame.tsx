"use client";

import Link from "next/link";
import { useEffect } from "react";
import { refreshLiveResult } from "@/app/actions";
import type { Result, TestRef } from "@/types";
import { loadSession, pathFor, saveSession, type Session } from "./session";
import { useSession } from "./use-session";

export type Finished = Session & { result: Result };

/** Heading and links shared by the Solutions and Analysis pages. */
export function ResultFrame({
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
  const testPath = kind === "live" ? `/live/${id}` : `/test/${id}`;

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
        <Link href={testPath} className="btn btn-pulse mt-6">Open the test</Link>
      </div>
    );
  }

  const { paper } = session;
  return (
    <div className="max-w-[104rem] px-4 py-6 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{page === "solutions" ? "Solutions" : "Analysis"}</h1>
          <p className="mt-1 text-lg text-muted">{paper.title}, {paper.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {page === "solutions" ? (
            <Link href={pathFor("analysis", testRef)} className="btn btn-primary">See analysis</Link>
          ) : (
            <Link href={pathFor("solutions", testRef)} className="btn btn-primary">See solutions</Link>
          )}
          {kind === "practice" && <Link href={testPath} className="btn btn-plain">Reattempt</Link>}
          <Link href={kind === "live" ? "/live" : "/exams/ssc"} className="btn btn-plain">
            {kind === "live" ? "All live exams" : "All tests"}
          </Link>
        </div>
      </div>
      {children(session as Finished)}
    </div>
  );
}
