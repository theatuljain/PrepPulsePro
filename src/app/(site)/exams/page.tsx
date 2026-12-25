import type { Metadata } from "next";
import { Suspense } from "react";
import { Directory, ExamDirectory } from "@/components/catalog";
import { PageHead } from "@/components/page-head";
import { catalog, categories, readyExams, readyTests } from "@/lib/catalog";

export const metadata: Metadata = { title: "All competitive exams" };

const stats = [
  [catalog.length, "Exams listed"],
  [readyExams, "Ready to practise"],
  [readyTests, "Tests to take"],
];

export default function ExamsPage() {
  return (
    <>
      <PageHead
        crumbs={[["Home", "/"]]}
        current="Exams"
        title="Explore all competitive exams"
        text="See the pattern, eligibility and topics of each exam. SSC tests are ready now, and more exams are on the way."
      >
        <dl className="mt-7 grid max-w-xl grid-cols-3 gap-3">
          {stats.map(([value, label], i) => (
            <div key={label} className="flex flex-col-reverse justify-end rounded-2xl border border-white/15 bg-white/10 p-3.5 sm:p-4">
              <dt className="text-sm text-[#d3e3df]">{label}</dt>
              <dd className={`font-heading text-2xl font-extrabold ${i === 0 ? "text-gold" : ""}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </PageHead>
      <div className="mx-auto max-w-7xl px-4 py-8 pb-16 sm:px-6 lg:px-8">
        <Suspense fallback={<Directory items={catalog} categories={categories} />}>
          <ExamDirectory items={catalog} categories={categories} />
        </Suspense>
      </div>
    </>
  );
}
