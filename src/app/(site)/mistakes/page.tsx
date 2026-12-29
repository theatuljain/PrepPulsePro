import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MistakesView } from "@/components/mistakes-view";
import { PageHead } from "@/components/page-head";
import { SpaceTabs } from "@/components/site-nav";
import { tables } from "@/lib/store";
import { currentStudent } from "@/lib/student";

export const metadata: Metadata = { title: "My mistakes", robots: { index: false } };

const LIMIT = 50;

export default function MistakesPage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <SpaceTabs active="/mistakes" />
      <PageHead title="My mistakes" text="Questions you answered wrong in a practice test. Answer one correctly and it leaves this list." />
      <Suspense fallback={<p className="mt-6">Opening your mistakes…</p>}>
        <Mistakes />
      </Suspense>
    </div>
  );
}

async function Mistakes() {
  const student = await currentStudent();
  if (!student) redirect("/login?next=/mistakes");
  const studentId = student.id;
  const [rows, total] = await Promise.all([
    tables.mistakes().find({ studentId }).sort({ at: -1 }).limit(LIMIT).toArray(),
    tables.mistakes().countDocuments({ studentId }),
  ]);
  const questions = await tables.questions().find({ _id: { $in: rows.map((r) => r.questionId) } }).toArray();
  const byId = new Map(questions.map((q) => [q.id, q]));
  // The answer stays on the server until the student has chosen an option.
  const list = rows.flatMap((r) => {
    const q = byId.get(r.questionId);
    return q
      ? [{ subject: r.subject, source: r.source, question: { id: q.id, text: q.text, options: q.options, image: q.image, optionImages: q.optionImages, hi: q.hi } }]
      : [];
  });
  return <MistakesView list={list} more={Math.max(total - LIMIT, 0)} />;
}
