"use client";

import Link from "next/link";
import { formatIst, formatWait } from "@/lib/time";
import { useNow } from "./use-now";

type Item = {
  id: string;
  title: string;
  subtitle: string;
  startAt: number;
  endAt: number;
  minutes: number;
  questions: number;
};

export function LiveList({ exams, now: serverNow }: { exams: Item[]; now: number }) {
  const now = useNow(serverNow);
  const groups = [
    {
      title: "Open now",
      items: exams.filter((e) => e.startAt <= now && now < e.endAt).sort((a, b) => a.endAt - b.endAt),
    },
    {
      title: "Upcoming",
      items: exams.filter((e) => now < e.startAt).sort((a, b) => a.startAt - b.startAt),
    },
    {
      title: "Finished",
      items: exams.filter((e) => e.endAt <= now).sort((a, b) => b.endAt - a.endAt).slice(0, 10),
    },
  ].filter((g) => g.items.length > 0);

  if (groups.length === 0) {
    return (
      <div className="mt-8 rounded-lg bg-mist p-8">
        <h2 className="text-xl font-bold">No live exam is scheduled yet</h2>
        <p className="mt-2 text-muted">Take a full mock test while you wait for the next one.</p>
        <Link href="/ssc" className="btn btn-primary mt-5">
          Choose your SSC exam
        </Link>
      </div>
    );
  }

  return groups.map((group) => (
    <section key={group.title} className="mt-10">
      <h2 className="text-2xl font-bold">{group.title}</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {group.items.map((e) => {
          const open = e.startAt <= now && now < e.endAt;
          const upcoming = now < e.startAt;
          return (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
              <div>
                <h3 className="text-xl font-semibold">{e.title}</h3>
                <p>{e.subtitle}</p>
                <p className="text-muted">
                  {e.questions} questions, {e.minutes} minutes
                </p>
                <p className="text-muted">
                  {formatIst(e.startAt)} to {formatIst(e.endAt)}
                </p>
              </div>
              {(open || upcoming) && (
                <div className="flex flex-wrap items-center gap-4">
                  <p>
                    <span className="block text-sm text-muted">
                      {open ? "Closes in" : "Starts in"}
                    </span>
                    <span className="text-xl font-bold tabular-nums">
                      {formatWait((open ? e.endAt : e.startAt) - now)}
                    </span>
                  </p>
                  <Link
                    href={`/live/${e.id}`}
                    className={`btn ${open ? "bg-pulse-dark text-white hover:bg-ink" : "btn-plain"}`}
                  >
                    {open ? "Join live exam" : "Read instructions"}
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
