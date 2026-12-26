import { Pause } from "lucide-react";
import Link from "next/link";
import { formatClock } from "@/lib/time";
import type { Session } from "./session";
import type { Exam } from "./use-exam";

/** Covers the paper while the clock is stopped, so the pause cannot be used to solve questions. */
export function PausedScreen({ exam, session }: { exam: Exam; session: Session }) {
  const { paper, counts, flat, left, resume } = exam;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-ivory p-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 text-center sm:p-8">
        <Pause aria-hidden className="mx-auto size-12 rounded-full bg-gold p-3 text-ink" />
        <h1 className="mt-4 text-2xl font-bold">Test paused</h1>
        <p className="mt-1 text-muted">{paper.title}, {paper.subtitle}</p>
        <dl className="my-6 grid grid-cols-2 gap-3">
          {[
            ["Time left", formatClock(left)],
            ["Answered", `${counts.answered + counts["answered-marked"]} of ${flat.length}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-mist p-3">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-heading text-xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <button autoFocus className="btn btn-pulse w-full" onClick={resume}>Resume test</button>
        <Link href={session.paper.backHref} className="btn btn-plain mt-3 w-full">Leave and finish later</Link>
        <p className="mt-4 text-sm text-muted">
          Your saved answers and time stay in this browser. Open the test again to resume.
        </p>
      </div>
    </main>
  );
}
