import Form from "next/form";
import Link from "next/link";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { QuestionCard } from "@/components/admin/question-card";
import { requireAdmin } from "@/lib/auth";
import { inBank, listReports, questionCounts, tables } from "@/lib/store";

export default async function QuestionBank({ searchParams }: PageProps<"/admin/questions">) {
  await requireAdmin();
  const query = await searchParams;
  const [subjects, counts, reports] = await Promise.all([
    tables.subjects().find().sort({ order: 1 }).toArray(), questionCounts(), listReports(),
  ]);
  const current = subjects.find((s) => s.slug === query.subject) ?? subjects[0];
  if (!current) {
    return (
      <>
        <AdminHead title="Question bank" />
        <Empty>There are no subjects yet. Add one under Subjects first.</Empty>
      </>
    );
  }
  const subject = current.slug;
  const search = typeof query.q === "string" ? query.q.trim() : "";
  const all = await tables.questions().find({ subject, ...inBank }).sort({ order: 1 }).toArray();
  const words = search.toLowerCase();
  const found = all.filter((q) => [q.id, q.text, ...q.options, q.hi?.text ?? ""].some((t) => t.toLowerCase().includes(words)));
  const reported = new Set(reports.map((r) => r.questionId));

  return (
    <>
      <AdminHead title="Question bank" text="The sample questions behind the sectional, full and “style” tests. Questions of an uploaded paper are under Question papers." />
      <nav aria-label="Subjects" className="flex flex-wrap gap-2">
        {subjects.map(({ slug: key, name }) => (
          <Link key={key} href={`/admin/questions?subject=${key}`} aria-current={key === subject ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg border px-4 font-semibold ${
              key === subject ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
            }`}>
            {name} ({counts[key] ?? 0})
          </Link>
        ))}
      </nav>
      <Form key={subject} action="/admin/questions" className="mt-4 flex max-w-xl gap-3">
        <input type="hidden" name="subject" value={subject} />
        <input type="search" name="q" defaultValue={search} aria-label={`Search ${current.name}`} placeholder="Search questions" className="field mt-0!" />
        <button className="btn btn-primary">Search</button>
      </Form>
      {search && <p className="mt-4">{found.length} of {all.length} questions match “{search}”.</p>}
      {found.length === 0 ? (
        <div className="mt-4"><Empty>{search ? "No question matches. Try a shorter word." : "This subject has no questions yet."}</Empty></div>
      ) : (
        <ul className="panel mt-5 divide-y divide-line">
          {found.map((q) => (
            <li key={q.id} id={q.id} className="scroll-mt-20 p-5">
              <p className="mb-1 flex flex-wrap items-center gap-3 text-sm text-muted">
                {q.id}
                {reported.has(q.id) && (
                  <Link href="/admin/reports" className="rounded-full bg-[#fdebe8] px-3 py-1 font-semibold text-[#a92c19] underline">Reported</Link>
                )}
                <Link href={`/admin/questions/${q.id}`} aria-label={`Edit ${q.id}`} className="btn btn-plain ml-auto px-4">Edit</Link>
              </p>
              <QuestionCard q={q} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
