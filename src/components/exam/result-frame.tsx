"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { refreshLiveResult } from "@/app/actions";
import { openResult } from "@/app/student-actions";
import type { Result, TestRef } from "@/types";
import { useAccount } from "../account";
import { loadSession, pathFor, saveSession, type Session } from "./session";
import { useSession } from "./use-session";

export type Finished = Session & { result: Result };

const testPath = ({ kind, id }: TestRef) => (kind === "live" ? `/live/${id}` : `/test/${id}`);
/** Back to the tests of the same exam. The address is saved with the paper. */
export const allTests = ({ kind }: TestRef, session?: Session | null) =>
  kind === "live"
    ? { href: "/live", label: "All live exams" }
    : { href: session?.paper.backHref ?? "/exams", label: "All tests" };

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
  const all = allTests(testRef, session);
  const { kind, id } = testRef;
  const account = useAccount();
  const missing = session !== undefined && !session?.result;
  const fetched = missing && session === null && !!account?.student;
  const [absent, setAbsent] = useState(false);

  // A test that was taken on another device is in the account.
  useEffect(() => {
    if (!fetched) return;
    let gone = false;
    openResult({ kind, id })
      .then((res) => {
        if (gone) return;
        if (!res.ok) return setAbsent(true);
        const { name, attemptId, paper, answers, result, usedMs, at } = res;
        const totalMs = paper.minutes * 60_000;
        const opened = Object.fromEntries(Object.keys(answers).map((q) => [q, true]));
        saveSession({ kind, id }, { name, attemptId, paper, answers, result, totalMs, deadline: at + totalMs - usedMs, current: 0, marked: {}, visited: opened });
      })
      .catch(() => !gone && setAbsent(true));
    return () => {
      gone = true;
    };
  }, [fetched, kind, id]);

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

  if (session === undefined || (missing && !account) || (fetched && !absent)) return <p className="p-8 text-lg">Opening your result…</p>;
  if (!session?.result) {
    return (
      <div className="max-w-[104rem] px-4 py-12 sm:px-8">
        <h1 className="text-3xl font-bold">No result here yet</h1>
        <p className="mt-2 max-w-xl text-lg text-muted">
          {account?.student ? "This result is not in your account." : "Results are kept in the browser where you took the test."}{" "}
          Take the test to see your {page === "solutions" ? "solutions" : "analysis"}.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href={testPath(testRef)} className="btn btn-pulse">Open the test</Link>
          <Link href={all.href} className="btn btn-plain">{all.label}</Link>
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
              <Link href={allTests(testRef, session).href} className="btn btn-plain">{allTests(testRef).label}</Link>
            </div>
          </div>
          {children(session)}
        </div>
      )}
    </ResultGate>
  );
}
