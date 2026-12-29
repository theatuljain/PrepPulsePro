"use client";

import Link from "next/link";
import type { LiveItem } from "@/lib/live-items";
import { formatIst, formatWait } from "@/lib/time";
import { useAccount } from "./account";
import { useNow } from "./use-now";

/** The live exam that matters most: one of the student's own exam first, then the one that opens or closes soonest. */
export function NextLive({ exams, now: serverNow }: { exams: LiveItem[]; now: number }) {
  const now = useNow(serverNow);
  const target = useAccount()?.student?.target;
  const next = exams
    .filter((e) => now < e.endAt)
    .sort((a, b) => Number(b.exam === target) - Number(a.exam === target) || Math.max(a.startAt, now) - Math.max(b.startAt, now) || a.endAt - b.endAt)[0];
  if (!next) return <p className="mt-3 rounded-2xl border border-line bg-white p-5 text-muted">No live exam is scheduled now.</p>;
  const open = next.startAt <= now;
  return (
    <div className="mt-3 rounded-2xl border border-line bg-white p-5">
      <p className={`font-semibold ${open ? "text-done" : "text-muted"}`}>
        {open ? `Open now, closes in ${formatWait(next.endAt - now)}` : `Starts in ${formatWait(next.startAt - now)}`}
      </p>
      <h3 className="mt-1 text-lg font-bold">{next.title}</h3>
      <p className="text-muted">{next.subtitle}. {next.questions} questions, {next.minutes} minutes.</p>
      {!open && <p className="text-muted">{formatIst(next.startAt)}</p>}
      <Link href={`/live/${next.id}`} className={`btn mt-4 ${open ? "btn-pulse" : "btn-plain"}`}>{open ? "Join live exam" : "Read instructions"}</Link>
    </div>
  );
}
