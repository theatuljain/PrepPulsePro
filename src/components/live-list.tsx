"use client";

import Link from "next/link";
import type { LiveItem } from "@/lib/live-items";
import { formatIst, formatWait } from "@/lib/time";
import { useNow } from "./use-now";

export function LiveList({
  exams,
  now: serverNow,
  emptyText = "No live exam is scheduled yet",
}: {
  exams: LiveItem[];
  now: number;
  emptyText?: string;
}) {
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
      <div className="mt-4 rounded-2xl border border-line bg-white p-8">
        <h2 className="text-xl font-bold">{emptyText}</h2>
        <p className="mt-2 text-muted">Take a free mock test while you wait for the next one.</p>
        <Link href="/free-mock" className="btn btn-primary mt-5">
          See free mock tests
        </Link>
      </div>
    );
  }

  return groups.map((group) => (
    <section key={group.title} className="mt-6">
      <h2 className="text-xl font-bold">{group.title}</h2>
      <ul className="mt-3 space-y-4">
        {group.items.map((e) => {
          const open = e.startAt <= now && now < e.endAt;
          const upcoming = now < e.startAt;
          return (
            <li key={e.id} className="flex flex-wrap items-center card justify-between gap-x-8 gap-y-4 p-5 sm:px-6">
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
                    className={`btn ${open ? "btn-pulse" : "btn-plain"}`}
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
