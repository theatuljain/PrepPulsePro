"use client";

import { formatClock } from "@/lib/time";
import type { Session } from "./session";
import { tally, type Exam } from "./use-exam";

/** Summary shown before a test is submitted, and when the time ends. */
export function SubmitDialog({ exam, session }: { exam: Exam; session: Session }) {
  const { left, timeUp, unsaved, sending, error, submit, confirmBox: box } = exam;
  return (
    <dialog
      ref={box}
      aria-labelledby="submit-title"
      onCancel={(e) => (sending || timeUp) && e.preventDefault()}
      className="m-auto w-[min(42rem,94vw)] rounded-lg p-5 text-ink sm:p-7"
    >
      <h2 id="submit-title" className="text-2xl font-bold">
        {timeUp ? "Time is up" : "Submit your test?"}
      </h2>
      <p className="mt-1 text-muted">
        {timeUp
          ? "Your saved answers are being submitted."
          : `You have ${formatClock(left)} left. You cannot change answers after submitting.`}
      </p>
      {unsaved && !timeUp && (
        <p className="mt-3 rounded-md bg-[#fff3e6] px-4 py-3">
          Your choice on question {session.current + 1} is not saved, so it will not be marked.
        </p>
      )}
      <SummaryTable session={session} />
      {error && <p role="alert" className="mt-4 font-semibold text-skip">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        {!timeUp && (
          <button className="btn btn-plain" disabled={sending} onClick={() => box.current?.close()}>
            Go back to the test
          </button>
        )}
        <button className="btn btn-primary" disabled={sending} onClick={() => void submit()}>
          {sending ? "Submitting…" : "Submit test"}
        </button>
      </div>
    </dialog>
  );
}

/** Answered, skipped and marked counts for each subject. */
export function SummaryTable({ session }: { session: Session }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b-2 border-ink">
            <th className="py-2 pr-3">Subject</th>
            <th className="px-2 py-2">Answered</th>
            <th className="px-2 py-2">Skipped</th>
            <th className="px-2 py-2">Marked</th>
            <th className="py-2 pl-2">Not visited</th>
          </tr>
        </thead>
        <tbody>
          {session.paper.paper.map((s) => {
            const c = tally(session, s.questions.map((x) => x.id));
            return (
              <tr key={s.key} className="border-b border-line tabular-nums">
                <td className="py-2 pr-3">{s.name}</td>
                <td className="px-2">{c.answered + c["answered-marked"]}</td>
                <td className="px-2">{c.skipped}</td>
                <td className="px-2">{c.marked + c["answered-marked"]}</td>
                <td className="pl-2">{c.unseen}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
