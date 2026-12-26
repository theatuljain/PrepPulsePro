import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { TestRow } from "@/components/test-row";
import { exams, SECTIONAL } from "@/lib/exams";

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
        text="Daily current affairs quizzes are being prepared. Until then, practise General Awareness here."
      />
      <h2 className="mt-9 text-2xl font-bold">General Awareness practice</h2>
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
