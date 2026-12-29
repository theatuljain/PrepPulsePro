import Link from "next/link";
import { notFound } from "next/navigation";
import { removeExam } from "@/app/admin/exam-actions";
import { AdminHead, BackLink, Empty, Status } from "@/components/admin/page-parts";
import { DeleteButton, HideButton, MoveButtons } from "@/components/admin/row-actions";
import { ExamForm } from "@/components/admin/setup-fields";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { mainSubjects, markText } from "@/lib/exams";
import { tables } from "@/lib/store";

export default async function EditExam({ params }: PageProps<"/admin/exams/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [row, { categories, exams }] = await Promise.all([tables.exams().findOne({ _id: id }), loadCatalog()]);
  const exam = exams.find((e) => e.slug === id);
  if (!row || !exam) notFound();
  return (
    <>
      <BackLink href="/admin/exams">All exams</BackLink>
      <AdminHead title={row.name} text={row.fullName}>
        <Link href={`/admin/exams/${id}/stages/new`} className="btn btn-primary">Add stage</Link>
      </AdminHead>

      <h2 className="mb-3 text-xl font-bold">Stages</h2>
      {exam.stages.length === 0 ? <Empty>No stages yet. Add the first one, such as Pre or Written exam.</Empty> : (
        <ul className="panel divide-y divide-line">
          {exam.stages.map((s, i) => {
            const main = mainSubjects(s);
            return (
              <li key={s.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
                <MoveButtons kind="stage" id={id} stage={s.slug} name={s.name} first={i === 0} last={i === exam.stages.length - 1} />
                <div className="min-w-0 flex-1 basis-60">
                  <h3 className="text-lg font-bold">{s.name} <span className="font-medium text-muted">({s.official})</span></h3>
                  <p>{main.map((x) => x.name).join(", ")}</p>
                  <p className="text-muted">
                    {s.minutes} minutes, +{markText(s.marks)} for correct, {s.negative ? `−${markText(s.negative)} for wrong` : "no negative marking"}
                  </p>
                </div>
                <Status on={!s.hidden && main.length > 0} yes="Ready" text={s.hidden ? "Hidden" : "Its subjects have no questions"} />
                <div className="flex gap-2.5">
                  <HideButton kind="stage" id={id} stage={s.slug} name={s.name} hidden={!!s.hidden} />
                  <Link href={`/admin/exams/${id}/stages/${s.slug}`} aria-label={`Edit ${s.name}`} className="btn btn-plain px-4">Edit</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="mt-8 mb-3 text-xl font-bold">Exam details</h2>
      <ExamForm row={row} categories={categories} />
      <div className="mt-6">
        <DeleteButton action={removeExam} id={id} name={row.name} warning="Its stages and tests leave the website. Scores of students stay." />
      </div>
    </>
  );
}
