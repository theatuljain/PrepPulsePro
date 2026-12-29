import { notFound } from "next/navigation";
import { BlockButton } from "@/components/admin/block-button";
import { AdminHead, BackLink, Empty, Table } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { findStage } from "@/lib/exams";
import { percent } from "@/lib/progress";
import { tables } from "@/lib/store";
import { formatIst } from "@/lib/time";

const LIMIT = 100;

export default async function StudentPage({ params }: PageProps<"/admin/students/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [student, records, count, { exams }] = await Promise.all([
    tables.students().findOne({ _id: id }),
    tables.records().find({ studentId: id }).sort({ at: -1 }).limit(LIMIT).toArray(),
    tables.records().countDocuments({ studentId: id }),
    loadCatalog(),
  ]);
  if (!student) notFound();
  const sum = (f: (r: (typeof records)[number]) => number) => records.reduce((t, r) => t + f(r), 0);
  const correct = sum((r) => r.correct);
  const facts = [
    ["Mobile", student.phone ?? "Not added yet"],
    ["Email", student.email],
    ["Preparing for", exams.find((e) => e.slug === student.target)?.name ?? "–"],
    ["Joined", formatIst(student.createdAt)],
    ["Tests taken", `${count}`],
    ["Accuracy", records.length ? `${percent(correct, correct + sum((r) => r.wrong))}%` : "–"],
  ];
  return (
    <>
      <BackLink href="/admin/students">All students</BackLink>
      <AdminHead title={student.name} text={student.blocked ? "This account is blocked." : undefined}>
        <BlockButton id={student.id} name={student.name} blocked={!!student.blocked} />
      </AdminHead>
      <dl className="panel grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-8 mb-3 text-xl font-bold">{count > LIMIT ? `Latest ${LIMIT} tests` : "Tests"}</h2>
      {records.length === 0 ? <Empty>This student has not finished a test yet.</Empty> : (
        <Table label={`Tests of ${student.name}`} heads={["Test", "Score", "Correct", "Wrong", "Finished"]}>
          {records.map((r) => {
            const place = findStage(exams, r.exam, r.stage);
            return (
              <tr key={r._id}>
                <th scope="row" className="py-3 font-semibold">
                  {r.title}
                  <span className="block text-sm font-normal text-muted">{place && `${place.exam.name} ${place.stage.name}`}{r.test.kind === "live" && ", live exam"}</span>
                </th>
                <td className="font-bold whitespace-nowrap">{Math.round(r.score * 100) / 100} / {r.max}</td>
                <td>{r.correct}</td>
                <td>{r.wrong}</td>
                <td className="whitespace-nowrap">{formatIst(r.at)}</td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
