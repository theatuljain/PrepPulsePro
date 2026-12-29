import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AffairsList } from "@/components/affairs-list";
import { PageHead } from "@/components/page-head";
import { TestRow } from "@/components/test-row";
import { getShown } from "@/lib/catalog-data";
import { listAffairs } from "@/lib/store";
import { stageTests } from "@/lib/tests";
import { thisMonth } from "@/lib/time";

export const metadata: Metadata = { title: "Current affairs" };

export default async function CurrentAffairsPage() {
  const { exams } = await getShown();
  const withGk = exams.flatMap((exam) => {
    const test = exam.stages.flatMap((s) => stageTests(exam, s).sectional).find((t) => t.id.endsWith(".gk"));
    return test ? [{ ...test, title: `${exam.name} General Awareness` }] : [];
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
      {withGk.length > 0 && <h2 className="mt-10 text-2xl font-bold">General Awareness practice</h2>}
      <ul className="mt-4 grid gap-3.5 xl:grid-cols-2">
        {withGk.map((test) => <TestRow key={test.id} test={test} />)}
      </ul>
    </div>
  );
}

async function Months() {
  await connection();
  return <AffairsList affairs={await listAffairs()} month={thisMonth()} />;
}
