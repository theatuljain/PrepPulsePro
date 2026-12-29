import Link from "next/link";
import { notFound } from "next/navigation";
import { removePaper } from "@/app/admin/paper-actions";
import { PaperSettings, PublishButton } from "@/components/admin/paper-forms";
import { AdminHead, BackLink, Status } from "@/components/admin/page-parts";
import { QuestionCard } from "@/components/admin/question-card";
import { DeleteButton } from "@/components/admin/row-actions";
import { requireAdmin } from "@/lib/auth";
import { shownCatalog } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog-data";
import { findStage, markText } from "@/lib/exams";
import { siteUrl } from "@/lib/site";
import { tables } from "@/lib/store";

export default async function PaperPage({ params }: PageProps<"/admin/papers/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [row, questions, catalog] = await Promise.all([
    tables.papers().findOne({ _id: id }), tables.questions().find({ paper: id }).sort({ order: 1 }).toArray(), loadCatalog(),
  ]);
  if (!row) notFound();
  const found = findStage(catalog.exams, row.exam, row.stage);
  const shown = !!findStage(shownCatalog(catalog).exams, row.exam, row.stage)?.stage.papers.some((p) => p.id === id);
  const test = `${row.exam}.${row.stage}.paper.${id}`;

  const numbers = (list: typeof questions) => {
    const all = list.map((q) => questions.indexOf(q) + 1);
    return all.length > 12 ? `${all.slice(0, 12).join(", ")} and ${all.length - 12} more` : all.join(", ");
  };
  const hindi = questions.some((q) => q.hi);
  const seen = new Set<string>();
  const checks: [string, typeof questions][] = [
    ["Without a solution", questions.filter((q) => !q.explanation && !q.solutionImage)],
    ["Without Hindi, so English is shown", hindi ? questions.filter((q) => !q.hi) : []],
    // Questions with pictures often share their text.
    ["Same text as an earlier question", questions.filter((q) => {
      const key = JSON.stringify([q.text, q.options, q.image?.id]);
      return seen.has(key) || !seen.add(key);
    })],
  ];
  const { _id, ...paper } = row;

  return (
    <>
      <BackLink href="/admin/papers">All question papers</BackLink>
      <AdminHead title={row.title} text={found ? `${found.exam.name} ${found.stage.name}. ${row.year ? `Previous year paper ${row.year}` : "Mock test"}` : "The exam of this paper was deleted."}>
        <div className="flex flex-wrap items-center gap-3">
          <Status on={shown} text={row.published ? "Exam is hidden" : "Not published"} />
          {shown && <a href={`${siteUrl}/test/${test}`} target="_blank" aria-label="Open the test on the website, in a new tab" className="btn btn-plain px-4">Open test</a>}
          <PublishButton id={_id} title={row.title} published={row.published} main />
        </div>
      </AdminHead>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Questions", questions.length],
          ["Time", `${row.minutes} min`],
          ["Marks", `+${markText(row.marks)}, ${row.negative ? `−${markText(row.negative)}` : "no negative"}`],
          ["Languages", hindi ? "English, Hindi" : "One"],
        ].map(([label, value]) => (
          <div key={label} className="panel p-4">
            <dt className="text-muted">{label}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {checks.some(([, list]) => list.length > 0) && (
        <section className="mt-4 rounded-xl bg-[#fff3e6] p-4">
          <h2 className="font-sans font-bold">Check before you publish</h2>
          <ul className="mt-1 list-disc pl-5">
            {checks.map(([label, list]) => list.length > 0 && <li key={label}>{label}: question {numbers(list)}</li>)}
          </ul>
        </section>
      )}

      <details className="panel mt-4">
        <summary className="cursor-pointer p-5 font-semibold">Change name, time, marks or year</summary>
        <PaperSettings row={paper} />
      </details>

      {row.sections.map((s) => {
        const list = questions.filter((q) => q.subject === s.key);
        return list.length > 0 && (
          <section key={s.key} className="mt-8">
            <h2 className="text-xl font-bold">{s.name} ({list.length})</h2>
            <ul className="panel mt-3 divide-y divide-line">
              {list.map((q) => (
                <li key={q.id} id={q.id} className="scroll-mt-20 p-5">
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <h3 className="font-sans text-muted">Question {questions.indexOf(q) + 1}{q.topic && `, ${q.topic}`}</h3>
                    <Link href={`/admin/questions/${q.id}`} aria-label={`Edit question ${questions.indexOf(q) + 1}`} className="btn btn-plain px-4">Edit</Link>
                  </div>
                  <QuestionCard q={q} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="mt-8">
        <DeleteButton action={removePaper} id={_id} name={row.title} warning="Its questions and pictures are deleted too. Scores that students already have stay." />
      </div>
    </>
  );
}
