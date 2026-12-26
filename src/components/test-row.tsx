"use client";

import { Clock, FileText, ListChecks } from "lucide-react";
import Link from "next/link";
import { num, pathFor } from "./exam/session";
import { useSession } from "./exam/use-session";

export type TestItem = {
  id: string;
  title: string;
  note?: string;
  questions: number;
  marks: number;
  minutes: number;
};

/** One test with everything a student can do with it: start, resume, or review. */
export function TestRow({ test }: { test: TestItem }) {
  const ref = { kind: "practice", id: test.id } as const;
  const session = useSession(ref);
  const result = session?.result;
  const href = `/test/${test.id}`;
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
        {result ? (
          <div className="flex w-full gap-2.5 sm:w-auto">
            <Link href={pathFor("solutions", ref)} aria-label={`Solutions of ${test.title}`} className="btn btn-primary flex-1 sm:w-32">
              Solutions
            </Link>
            <Link href={pathFor("analysis", ref)} aria-label={`Analysis of ${test.title}`} className="btn btn-plain flex-1 sm:w-32">
              Analysis
            </Link>
          </div>
        ) : (
          <Link
            href={href}
            aria-label={`${session ? "Resume" : "Start"} ${test.title}`}
            className="btn btn-pulse w-full sm:w-36"
          >
            {session ? "Resume" : "Start now"}
          </Link>
        )}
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
