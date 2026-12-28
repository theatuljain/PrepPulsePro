import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AffairsList } from "@/components/affairs-list";
import { PageHead } from "@/components/page-head";
import { TestRow } from "@/components/test-row";
import { exams, SECTIONAL } from "@/lib/exams";
import { readDb } from "@/lib/store";
import { thisMonth } from "@/lib/time";

export const metadata: Metadata = { title: "Current affairs" };

export default function CurrentAffairsPage() {
  const withGk = exams.flatMap((exam) => {
    const stage = exam.stages.find((s) => s.subjects.includes("gk"));
    return stage ? [{ exam, stage }] : [];
  });
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <PageHead
        title="Current affairs"
        text="Choose a month to read or download its current affairs PDF, then test yourself."
      />
      <Suspense fallback={<p className="mt-8">Loading current affairs…</p>}>
        <Months />
      </Suspense>
      <h2 className="mt-10 text-2xl font-bold">General Awareness practice</h2>
      <ul className="mt-4 grid gap-3.5 xl:grid-cols-2">
        {withGk.map(({ exam, stage }) => (
          <TestRow
            key={exam.slug}
            test={{
              id: `${exam.slug}.${stage.slug}.sectional.gk`,
              title: `${exam.name} General Awareness`,
              questions: SECTIONAL.questions,
              marks: SECTIONAL.questions * stage.marks,
              minutes: SECTIONAL.minutes,
            }}
          />
        ))}
      </ul>
    </div>
  );
}

async function Months() {
  await connection();
  const { affairs = [] } = await readDb();
  return <AffairsList affairs={affairs.toSorted((a, b) => b.uploadedAt - a.uploadedAt)} month={thisMonth()} />;
}
