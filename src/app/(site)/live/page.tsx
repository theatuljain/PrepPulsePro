import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LiveList } from "@/components/live-list";
import { PageHead } from "@/components/page-head";
import { livePaper } from "@/lib/papers";
import { readDb } from "@/lib/store";
import { currentTime } from "@/lib/time";

export const metadata: Metadata = { title: "Live exams" };

export default function LivePage() {
  return (
    <>
      <PageHead
        crumbs={[["Home", "/"]]}
        current="Live exams"
        title="Live exams"
        text="Everyone takes the same paper during a fixed time. Join while the exam is open, then see your rank."
      />
      <div className="mx-auto max-w-6xl px-4 pt-2 pb-12 sm:px-6">
      <Suspense fallback={<p className="mt-8">Loading live exams…</p>}>
        <Exams />
      </Suspense>
      </div>
    </>
  );
}

async function Exams() {
  await connection();
  const { live } = await readDb();
  const exams = live.flatMap((l) => {
    const paper = livePaper(l);
    return paper
      ? [{
          id: l.id,
          title: l.title,
          subtitle: paper.meta.subtitle,
          startAt: l.startAt,
          endAt: l.endAt,
          minutes: l.minutes,
          questions: paper.meta.sections.reduce((t, s) => t + s.count, 0),
        }]
      : [];
  });
  return <LiveList exams={exams} now={currentTime()} />;
}
