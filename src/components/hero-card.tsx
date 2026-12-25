"use client";

import Link from "next/link";
import type { LiveItem } from "@/lib/live-items";
import { formatIst, formatWait } from "@/lib/time";
import { useNow } from "./use-now";

type Practice = { title: string; questions: number; marks: number; minutes: number; href: string };

/** Shows the live exam the admin has scheduled, or a full mock test when there is none. */
export function HeroCard({ live, now: serverNow, practice }: { live: LiveItem[]; now: number; practice: Practice }) {
  const now = useNow(serverNow);
  const next = live
    .filter((e) => now < e.endAt)
    .sort((a, b) => Math.max(a.startAt, now) - Math.max(b.startAt, now) || a.endAt - b.endAt)[0];

  if (!next) return <PracticeCard {...practice} />;
  const open = next.startAt <= now;
  return (
    <Shell
      badge={open ? "Live exam open now" : "Next live exam"}
      title={next.title}
      text={`${next.subtitle}. ${next.questions} questions in ${next.minutes} minutes.`}
      facts={[
        [open ? "Closes in" : "Starts in", formatWait((open ? next.endAt : next.startAt) - now)],
        [open ? "Closes at" : "Starts at", formatIst(open ? next.endAt : next.startAt)],
      ]}
      href={`/live/${next.id}`}
      action={open ? "Join live exam" : "Read instructions"}
    />
  );
}

export function PracticeCard({ title, questions, marks, minutes, href }: Practice) {
  return (
    <Shell
      badge="Free mock test"
      title={title}
      text={`${questions} questions, ${marks} marks and a real exam screen. Start whenever you are ready.`}
      facts={[["Questions", `${questions}`], ["Time", `${minutes} min`]]}
      href={href}
      action="Start this mock test"
    />
  );
}

function Shell({
  badge,
  title,
  text,
  facts,
  href,
  action,
}: {
  badge: string;
  title: string;
  text: string;
  facts: [string, string][];
  href: string;
  action: string;
}) {
  return (
    <div className="dots rounded-3xl p-6 text-white shadow-[0_24px_48px_-20px_rgb(15_61_62/0.55)] sm:p-8">
      <p className="inline-flex items-center gap-2 rounded-full bg-pulse-dark px-3.5 py-1 text-sm font-semibold">
        <span aria-hidden className="size-2 rounded-full bg-white" />
        {badge}
      </p>
      <h2 className="mt-5 text-2xl leading-snug font-bold sm:text-3xl">{title}</h2>
      <p className="mt-2 text-[#d3e3df]">{text}</p>
      <dl className="my-6 grid grid-cols-2 gap-3">
        {facts.map(([label, value], i) => (
          <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <dt className="text-sm text-[#d3e3df]">{label}</dt>
            <dd className={`mt-0.5 font-heading text-lg font-bold tabular-nums sm:text-xl ${i === 0 ? "text-gold" : ""}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <Link href={href} className="btn btn-pulse w-full">
        {action}
      </Link>
    </div>
  );
}
