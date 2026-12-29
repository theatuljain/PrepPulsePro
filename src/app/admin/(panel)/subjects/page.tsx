import Link from "next/link";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { MoveButtons } from "@/components/admin/row-actions";
import { requireAdmin } from "@/lib/auth";
import { questionCounts, tables } from "@/lib/store";

export default async function Subjects() {
  await requireAdmin();
  const [subjects, exams, counts] = await Promise.all([
    tables.subjects().find().sort({ order: 1 }).toArray(), tables.exams().find().toArray(), questionCounts(),
  ]);
  return (
    <>
      <AdminHead title="Subjects" text="One subject can be used in many exams. Its questions are shared by all of them.">
        <Link href="/admin/subjects/new" className="btn btn-primary">Add subject</Link>
      </AdminHead>
      {subjects.length === 0 ? <Empty>No subjects yet.</Empty> : (
        <ul className="panel divide-y divide-line">
          {subjects.map((s, i) => {
            const used = exams.filter((e) => e.stages.some((x) => x.subjects.some((y) => y.key === s.slug))).length;
            return (
              <li key={s.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
                <MoveButtons kind="subject" id={s.slug} name={s.name} first={i === 0} last={i === subjects.length - 1} />
                <div className="min-w-0 flex-1 basis-60">
                  <h2 className="text-lg font-bold">{s.name}</h2>
                  <p className="text-muted">
                    {s.topics.length} topics, used in {used} {used === 1 ? "exam" : "exams"}
                  </p>
                </div>
                <Link href={`/admin/questions?subject=${s.slug}`} className={`flex min-h-11 items-center font-semibold underline underline-offset-4 ${counts[s.slug] ? "" : "text-skip"}`}>
                  {counts[s.slug] ?? 0} questions
                </Link>
                <Link href={`/admin/subjects/${s.slug}`} aria-label={`Edit ${s.name}`} className="btn btn-plain px-4">Edit</Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
