import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { TestRow } from "@/components/test-row";
import { categoryHref } from "@/lib/catalog";
import { getShown } from "@/lib/catalog-data";
import { stageTests } from "@/lib/tests";

export const metadata: Metadata = { title: "Free mock tests" };

export default async function FreeMockPage() {
  const { exams } = await getShown();
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <PageHead title="Free mock tests" text="Full papers with one clock and negative marking. Pick one and start.">
        <nav aria-label="Jump to an exam" className="mt-5 flex flex-wrap gap-2">
          {exams.map((e) => (
            <a key={e.slug} href={`#${e.slug}`} className="flex min-h-11 items-center rounded-full bg-white/12 px-5 font-semibold hover:bg-white/25">
              {e.name}
            </a>
          ))}
        </nav>
      </PageHead>
      {exams.map((exam) => (
        <section key={exam.slug} id={exam.slug} className="mt-9 scroll-mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 className="text-2xl font-bold">{exam.name}</h2>
            <Link href={`${categoryHref(exam.category)}?exam=${exam.slug}`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">
              All {exam.name} tests
            </Link>
          </div>
          <ul className="mt-2 grid gap-3.5 xl:grid-cols-2">
            {exam.stages.flatMap((stage) =>
              stageTests(exam, stage).full.map((t) => (
                <TestRow key={t.id} test={t.id.includes(".full.") ? { ...t, title: `${stage.name} mock test ${t.id.split(".").pop()}` } : t} />
              )),
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
