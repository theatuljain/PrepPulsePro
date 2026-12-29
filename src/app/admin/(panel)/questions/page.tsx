import Form from "next/form";
import Link from "next/link";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { subjects } from "@/lib/exams";
import { bankOf } from "@/lib/questions";
import { listReports } from "@/lib/store";
import type { SubjectKey } from "@/types";

export default async function QuestionBank({ searchParams }: PageProps<"/admin/questions">) {
  await requireAdmin();
  const query = await searchParams;
  const keys = Object.keys(subjects) as SubjectKey[];
  const subject = keys.find((k) => k === query.subject) ?? keys[0];
  const search = typeof query.q === "string" ? query.q.trim() : "";
  const all = bankOf(subject);
  const words = search.toLowerCase();
  const found = all.filter((q) => [q.id, q.text, ...q.options].some((t) => t.toLowerCase().includes(words)));
  const reported = new Set((await listReports()).map((r) => r.questionId));

  return (
    <>
      <AdminHead title="Question bank" text="The sample questions that the tests use now, with their answers and solutions." />
      <nav aria-label="Subjects" className="flex flex-wrap gap-2">
        {keys.map((key) => (
          <Link key={key} href={`/admin/questions?subject=${key}`} aria-current={key === subject ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg border px-4 font-semibold ${
              key === subject ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
            }`}>
            {subjects[key]} ({bankOf(key).length})
          </Link>
        ))}
      </nav>
      <Form key={subject} action="/admin/questions" className="mt-4 flex max-w-xl gap-3">
        <input type="hidden" name="subject" value={subject} />
        <input type="search" name="q" defaultValue={search} aria-label={`Search ${subjects[subject]}`} placeholder="Search questions" className="field mt-0!" />
        <button className="btn btn-primary">Search</button>
      </Form>
      {search && <p className="mt-4">{found.length} of {all.length} questions match “{search}”.</p>}
      {found.length === 0 ? (
        <div className="mt-4"><Empty>No question matches. Try a shorter word.</Empty></div>
      ) : (
        <ul className="panel mt-5 divide-y divide-line">
          {found.map((q) => (
            <li key={q.id} className="p-5">
              <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
                {q.id}
                {reported.has(q.id) && (
                  <Link href="/admin/reports" className="rounded-full bg-[#fdebe8] px-3 py-1 font-semibold text-[#a92c19] underline">Reported</Link>
                )}
              </p>
              <h2 className="mt-1 font-sans text-lg font-semibold whitespace-pre-line">{q.text}</h2>
              <ol className="mt-2 grid list-[upper-alpha] gap-x-10 pl-6 sm:grid-cols-2">
                {q.options.map((option, i) => (
                  <li key={option} className={`py-1 ${i === q.answer ? "font-bold text-[#176b2d]" : ""}`}>
                    {option}{i === q.answer && " (correct)"}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-muted">{q.explanation}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
