"use client";

import { Bookmark, Clock, FileText, ListChecks } from "lucide-react";
import Link from "next/link";
import type { TestItem } from "@/lib/tests";
import { num, pathFor } from "./exam/session";
import { useSession } from "./exam/use-session";
import { changeStored, useStored } from "./stored";

/** One test with everything a student can do with it: open, resume, save, or review. */
export function TestRow({ test }: { test: TestItem }) {
  const ref = { kind: "practice", id: test.id } as const;
  const session = useSession(ref);
  // A test taken on another device is in the reports, and its solutions come from the account.
  const record = useStored("ppp:history")?.find((r) => r.test.id === test.id && r.test.kind === "practice" && r.review);
  const result = session ? session.result : record;
  const href = `/test/${test.id}`;
  const saved = useStored("ppp:saved-tests")?.some((s) => s.id === test.id) ?? false;
  const toggleSaved = () =>
    changeStored("ppp:saved-tests", (list) => {
      const rest = list.filter((s) => s.id !== test.id);
      return saved ? rest : [{ id: test.id, savedAt: Date.now() }, ...rest];
    });
  const facts = [
    [ListChecks, `${test.questions} questions`],
    [FileText, `${test.marks} marks`],
    [Clock, `${test.minutes} min`],
  ] as const;

  return (
    <li className="rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-4 sm:px-5">
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-bold">{test.title}</h3>
          <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-muted">
            {facts.map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon aria-hidden className="size-4" />
                {text}
              </li>
            ))}
          </ul>
          {test.note && <p className="mt-1.5 text-sm text-muted">{test.note}</p>}
        </div>
        <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
          <button
            aria-pressed={saved}
            aria-label={`Save ${test.title}`}
            onClick={toggleSaved}
            className={`btn btn-plain gap-2 px-4 ${result ? "w-full sm:w-28" : "w-28"}`}
          >
            <Bookmark aria-hidden className={`size-4 ${saved ? "fill-gold text-gold-dark" : ""}`} />
            {saved ? "Saved" : "Save"}
          </button>
          {result ? (
            <>
              <Link href={pathFor("solutions", ref)} aria-label={`Solutions of ${test.title}`} className="btn btn-primary flex-1 sm:w-32">
                Solutions
              </Link>
              <Link href={pathFor("analysis", ref)} aria-label={`Analysis of ${test.title}`} className="btn btn-plain flex-1 sm:w-32">
                Analysis
              </Link>
            </>
          ) : (
            <Link
              href={href}
              aria-label={`${session ? "Resume" : "Open"} ${test.title}`}
              className="btn btn-pulse flex-1 sm:w-36"
            >
              {session ? "Resume" : "Open"}
            </Link>
          )}
        </div>
      </div>
      {result && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 rounded-b-2xl border-t border-line bg-mist px-4 sm:px-5">
          <p>
            You scored <strong>{num(result.score)}</strong> out of {num(result.max)}
          </p>
          <Link href={href} aria-label={`Reattempt ${test.title}`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">
            Reattempt
          </Link>
        </div>
      )}
    </li>
  );
}
